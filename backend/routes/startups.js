/**
 * Startup Management Routes
 * 
 * Comprehensive API for managing startup projects with full CRUD operations,
 * team management, funding tracking, metrics, and AI content generation.
 * 
 * Features:
 * - Startup lifecycle management
 * - Team collaboration and permissions
 * - Funding round tracking
 * - Business metrics and analytics
 * - AI-generated content integration
 * - Premium feature gating
 */

const express = require('express');
const mongoose = require('mongoose');

// Import models and middleware
const Startup = require('../models/Startup');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const { 
  authenticateToken, 
  requireRole, 
  requireEmailVerification 
} = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all startup routes
router.use(authenticateToken);

/**
 * GET /api/startups
 * Get user's startups with pagination and filtering
 */
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, stage, industry, sort = 'createdAt' } = req.query;
    const userId = req.user._id;

    // Build query filters
    const query = {
      $or: [
        { owner: userId },
        { 'team.user': userId, 'team.status': 'active' }
      ],
      isActive: true
    };

    if (stage) query.stage = stage;
    if (industry) query.industry = industry;

    // Build sort options
    const sortOptions = {};
    if (sort === 'createdAt') sortOptions.createdAt = -1;
    else if (sort === 'name') sortOptions.name = 1;
    else if (sort === 'stage') sortOptions.stage = 1;
    else if (sort === 'funding') sortOptions.totalFunding = -1;

    const startups = await Startup.find(query)
      .populate('owner', 'firstName lastName email')
      .populate('team.user', 'firstName lastName email')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Startup.countDocuments(query);

    // Add user role for each startup
    const startupsWithRole = startups.map(startup => {
      let userRole = 'team-member';
      
      if (startup.owner._id.toString() === userId.toString()) {
        userRole = 'owner';
      } else {
        const teamMember = startup.team.find(member => 
          member.user && member.user._id.toString() === userId.toString()
        );
        if (teamMember) {
          userRole = teamMember.role;
        }
      }

      return {
        ...startup,
        userRole,
        teamSize: startup.team.filter(member => member.status === 'active').length
      };
    });

    res.json({
      success: true,
      startups: startupsWithRole,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        hasMore: page * limit < total,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching startups:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch startups',
      code: 'FETCH_STARTUPS_ERROR'
    });
  }
});

/**
 * POST /api/startups
 * Create a new startup
 */
router.post('/', requireEmailVerification, async (req, res) => {
  try {
    const {
      name, tagline, description, industry, businessModel, 
      stage = 'idea', location, website, socialLinks
    } = req.body;

    const userId = req.user._id;

    // Check subscription limits
    const user = await User.findById(userId).populate('subscription');
    const subscription = user.subscription;

    if (subscription) {
      const canCreate = subscription.canUseFeature('startup-projects', 1);
      if (!canCreate.allowed) {
        return res.status(403).json({
          success: false,
          error: canCreate.reason,
          code: 'SUBSCRIPTION_LIMIT_EXCEEDED',
          currentUsage: canCreate.used,
          limit: canCreate.limit
        });
      }
    }

    // Input validation
    if (!name || !industry) {
      return res.status(400).json({
        success: false,
        error: 'Name and industry are required',
        code: 'VALIDATION_ERROR'
      });
    }

    // Create startup
    const startup = new Startup({
      name: name.trim(),
      tagline: tagline?.trim(),
      description: description?.trim(),
      industry,
      businessModel,
      stage,
      location,
      website,
      socialLinks,
      owner: userId,
      team: [{
        user: userId,
        email: req.user.email,
        name: req.user.getFullName(),
        role: 'founder',
        status: 'active',
        permissions: {
          canEdit: true,
          canInvite: true,
          canViewFinancials: true,
          canManageTeam: true
        }
      }]
    });

    await startup.save();

    // Update user's startup references and stats
    await req.user.addStartup(startup._id, 'owner');

    // Update subscription usage
    if (subscription) {
      await subscription.consumeFeature('startup-projects', 1);
    }

    // Mark onboarding step as complete
    if (!req.user.onboarding.steps.firstStartupCreated) {
      req.user.onboarding.steps.firstStartupCreated = true;
      await req.user.checkOnboardingCompletion();
      await req.user.save();
    }

    // Populate owner for response
    await startup.populate('owner', 'firstName lastName email');

    res.status(201).json({
      success: true,
      message: 'Startup created successfully',
      startup: {
        ...startup.toJSON(),
        userRole: 'owner',
        teamSize: 1
      }
    });

    console.log(`✅ Startup created: ${startup.name} by ${req.user.email} (${startup._id})`);

  } catch (error) {
    console.error('Error creating startup:', error);
    
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: 'A startup with this name already exists',
        code: 'DUPLICATE_NAME'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to create startup',
      code: 'CREATE_STARTUP_ERROR'
    });
  }
});

/**
 * GET /api/startups/:id
 * Get startup details by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid startup ID',
        code: 'INVALID_ID'
      });
    }

    const startup = await Startup.findById(id)
      .populate('owner', 'firstName lastName email avatar')
      .populate('team.user', 'firstName lastName email avatar');

    if (!startup || !startup.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Startup not found',
        code: 'STARTUP_NOT_FOUND'
      });
    }

    // Check access permissions
    const hasAccess = startup.owner._id.toString() === userId.toString() ||
                     startup.team.some(member => 
                       member.user && 
                       member.user._id.toString() === userId.toString() && 
                       member.status === 'active'
                     ) ||
                     startup.visibility === 'public';

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
        code: 'ACCESS_DENIED'
      });
    }

    // Determine user's role
    let userRole = null;
    let userPermissions = {};

    if (startup.owner._id.toString() === userId.toString()) {
      userRole = 'owner';
      userPermissions = {
        canEdit: true,
        canInvite: true,
        canViewFinancials: true,
        canManageTeam: true
      };
    } else {
      const teamMember = startup.team.find(member => 
        member.user && member.user._id.toString() === userId.toString()
      );
      if (teamMember) {
        userRole = teamMember.role;
        userPermissions = teamMember.permissions;
      }
    }

    // Filter sensitive data based on visibility and permissions
    const startupData = startup.toJSON();
    
    if (startup.visibility === 'private' && !userPermissions.canViewFinancials) {
      delete startupData.fundingRounds;
      delete startupData.metrics;
      delete startupData.legal;
      delete startupData.totalFunding;
      delete startupData.currentValuation;
    }

    res.json({
      success: true,
      startup: {
        ...startupData,
        userRole,
        userPermissions,
        teamSize: startup.team.filter(member => member.status === 'active').length
      }
    });

  } catch (error) {
    console.error('Error fetching startup:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch startup',
      code: 'FETCH_STARTUP_ERROR'
    });
  }
});

/**
 * PUT /api/startups/:id
 * Update startup details
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid startup ID',
        code: 'INVALID_ID'
      });
    }

    const startup = await Startup.findById(id);

    if (!startup || !startup.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Startup not found',
        code: 'STARTUP_NOT_FOUND'
      });
    }

    // Check edit permissions
    const isOwner = startup.owner.toString() === userId.toString();
    const teamMember = startup.team.find(member => 
      member.user && member.user._id.toString() === userId.toString()
    );
    const canEdit = isOwner || (teamMember && teamMember.permissions.canEdit);

    if (!canEdit) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions to edit this startup',
        code: 'EDIT_PERMISSION_DENIED'
      });
    }

    // Filter allowed update fields
    const allowedFields = [
      'name', 'tagline', 'description', 'industry', 'businessModel', 
      'stage', 'location', 'website', 'socialLinks', 'visibility', 
      'tags', 'competitors', 'goals'
    ];

    const filteredUpdateData = {};
    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        filteredUpdateData[field] = updateData[field];
      }
    });

    // Additional validations
    if (filteredUpdateData.name && !filteredUpdateData.name.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Startup name cannot be empty',
        code: 'VALIDATION_ERROR'
      });
    }

    // Update startup
    Object.assign(startup, filteredUpdateData);
    await startup.save();

    // Populate for response
    await startup.populate('owner', 'firstName lastName email');

    res.json({
      success: true,
      message: 'Startup updated successfully',
      startup: startup.toJSON()
    });

    console.log(`📝 Startup updated: ${startup.name} by ${req.user.email} (${startup._id})`);

  } catch (error) {
    console.error('Error updating startup:', error);
    
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: 'A startup with this name already exists',
        code: 'DUPLICATE_NAME'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update startup',
      code: 'UPDATE_STARTUP_ERROR'
    });
  }
});

/**
 * DELETE /api/startups/:id
 * Archive/delete startup
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid startup ID',
        code: 'INVALID_ID'
      });
    }

    const startup = await Startup.findById(id);

    if (!startup || !startup.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Startup not found',
        code: 'STARTUP_NOT_FOUND'
      });
    }

    // Only owner can delete startup
    if (startup.owner.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Only the startup owner can delete this startup',
        code: 'DELETE_PERMISSION_DENIED'
      });
    }

    // Archive instead of hard delete
    startup.isActive = false;
    startup.archivedAt = new Date();
    await startup.save();

    // Remove from user's active startups
    await req.user.removeStartup(startup._id);

    res.json({
      success: true,
      message: 'Startup archived successfully'
    });

    console.log(`🗑️ Startup archived: ${startup.name} by ${req.user.email} (${startup._id})`);

  } catch (error) {
    console.error('Error archiving startup:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to archive startup',
      code: 'ARCHIVE_STARTUP_ERROR'
    });
  }
});

/**
 * POST /api/startups/:id/team
 * Add team member to startup
 */
router.post('/:id/team', async (req, res) => {
  try {
    const { id } = req.params;
    const { email, name, role = 'team-member', equity = 0 } = req.body;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid startup ID',
        code: 'INVALID_ID'
      });
    }

    // Validation
    if (!email || !name || !role) {
      return res.status(400).json({
        success: false,
        error: 'Email, name, and role are required',
        code: 'VALIDATION_ERROR'
      });
    }

    const startup = await Startup.findById(id);
    if (!startup || !startup.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Startup not found',
        code: 'STARTUP_NOT_FOUND'
      });
    }

    // Check invite permissions
    const isOwner = startup.owner.toString() === userId.toString();
    const teamMember = startup.team.find(member => 
      member.user && member.user._id.toString() === userId.toString()
    );
    const canInvite = isOwner || (teamMember && teamMember.permissions.canInvite);

    if (!canInvite) {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions to invite team members',
        code: 'INVITE_PERMISSION_DENIED'
      });
    }

    // Check subscription limits
    const user = await User.findById(userId).populate('subscription');
    const subscription = user.subscription;
    
    if (subscription) {
      const canAdd = subscription.canUseFeature('team-members', 1);
      if (!canAdd.allowed) {
        return res.status(403).json({
          success: false,
          error: canAdd.reason,
          code: 'SUBSCRIPTION_LIMIT_EXCEEDED',
          currentUsage: canAdd.used,
          limit: canAdd.limit
        });
      }
    }

    // Add team member
    const newMemberData = {
      email: email.toLowerCase().trim(),
      name: name.trim(),
      role,
      equity: Math.max(0, Math.min(100, equity)),
      status: 'invited',
      permissions: {
        canEdit: ['co-founder', 'cto', 'cmo'].includes(role),
        canInvite: ['co-founder'].includes(role),
        canViewFinancials: ['co-founder', 'cfo'].includes(role),
        canManageTeam: ['co-founder'].includes(role)
      }
    };

    // Check if user exists in the system
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      newMemberData.user = existingUser._id;
      
      // Add startup reference to user
      await existingUser.addStartup(startup._id, role);
    }

    await startup.addTeamMember(newMemberData);

    // Update subscription usage
    if (subscription) {
      await subscription.consumeFeature('team-members', 1);
    }

    // Mark onboarding step
    if (!req.user.onboarding.steps.teamInviteSent) {
      req.user.onboarding.steps.teamInviteSent = true;
      await req.user.checkOnboardingCompletion();
      await req.user.save();
    }

    res.status(201).json({
      success: true,
      message: 'Team member added successfully',
      teamMember: newMemberData
    });

    console.log(`👥 Team member added to ${startup.name}: ${email} as ${role}`);

  } catch (error) {
    console.error('Error adding team member:', error);
    
    if (error.message.includes('already exists')) {
      return res.status(409).json({
        success: false,
        error: error.message,
        code: 'TEAM_MEMBER_EXISTS'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to add team member',
      code: 'ADD_TEAM_MEMBER_ERROR'
    });
  }
});

/**
 * GET /api/startups/stats
 * Get user's startup statistics
 */
router.get('/stats/overview', async (req, res) => {
  try {
    const userId = req.user._id;

    // Get user's startups
    const startups = await Startup.find({
      $or: [
        { owner: userId },
        { 'team.user': userId, 'team.status': 'active' }
      ],
      isActive: true
    });

    // Calculate statistics
    const stats = {
      totalStartups: startups.length,
      ownedStartups: startups.filter(s => s.owner.toString() === userId.toString()).length,
      teamStartups: startups.filter(s => s.owner.toString() !== userId.toString()).length,
      
      byStage: {},
      byIndustry: {},
      
      totalFunding: 0,
      totalTeamMembers: 0,
      averageTeamSize: 0,
      
      contentGenerated: 0,
      totalTokensUsed: 0
    };

    // Aggregate statistics
    startups.forEach(startup => {
      // Count by stage
      stats.byStage[startup.stage] = (stats.byStage[startup.stage] || 0) + 1;
      
      // Count by industry
      stats.byIndustry[startup.industry] = (stats.byIndustry[startup.industry] || 0) + 1;
      
      // Sum funding
      stats.totalFunding += startup.totalFunding || 0;
      
      // Count team members
      const activeTeamMembers = startup.team.filter(member => member.status === 'active').length;
      stats.totalTeamMembers += activeTeamMembers;
      
      // Count AI content
      stats.contentGenerated += startup.aiGeneratedContent.length;
      stats.totalTokensUsed += startup.analytics.totalTokensUsed || 0;
    });

    stats.averageTeamSize = stats.totalStartups > 0 
      ? Math.round(stats.totalTeamMembers / stats.totalStartups * 10) / 10 
      : 0;

    res.json({
      success: true,
      stats
    });

  } catch (error) {
    console.error('Error fetching startup stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch startup statistics',
      code: 'FETCH_STATS_ERROR'
    });
  }
});

module.exports = router;