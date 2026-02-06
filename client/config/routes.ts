/**
 * Refer https://pro.ant.design/docs/router-and-nav
 */

export default [
  {
    path: '/',
    component: '../layouts/BlankLayout',
    routes: [
      {
        path: '/user',
        component: '../layouts/UserLayout',
        routes: [
          {
            name: 'login',
            path: '/user/login',
            component: './Auth/login',
          },
          {
            name: 'forgot password',
            path: '/user/forgot-password',
            component: './Auth/credentials/ForgotPassword',
          },
          {
            name: 'reset password',
            path: '/user/reset-password/:id/:token',
            component: './Auth/credentials/ResetPassword',
          },
          {
            name: 'change initial password',
            path: '/user/change-initial-password',
            component: './Auth/credentials/ChangeInitialPassword',
          },
          {
            name: '4033',
            path: '/4033',
            component: './403',
          },
        ],
      },
      {
        path: '/',
        component: '../layouts/SecurityLayout',
        routes: [
          {
            path: '/',
            component: '../layouts/BasicLayout',
            // authority: ['ADMIN'],
            routes: [
              {
                path: '/',
                redirect: '/dashboard/resource',
              },
              {
                path: '/dashboard',
                name: 'Dashboard',
                icon: 'dashboard',
                access: 'canViewDashboard',
                routes: [
                  {
                    path: '/dashboard/resource',
                    name: 'Resources',
                    icon: 'MailOutlined',
                    access: 'canViewDashboardResource',
                    component: './Dashboard/Resources',
                  },
                  {
                    path: '/dashboard/timeline',
                    name: 'Timeline',
                    access: 'canViewDashboardTimeline',
                    component: './Dashboard/Timeline',
                  },
                  {
                    path: '/dashboard/project-cost',
                    name: 'Project Cost',
                    access: 'canViewDashboardTimeline',
                    component: './Dashboard/ProjectCost',
                  },
                  {
                    path: '/dashboard/finance',
                    name: 'Finance',
                    access: 'canViewDashboardFinancial',
                    component: './Dashboard/PowerBI',
                  },
                ],
              },
              {
                path: '/returning-available',
                name: 'Returning/Available',
                icon: 'CalendarOutlined',
                component: './ReturningAvailable',
              },
              {
                path: '/resources',
                name: 'All Resources',
                icon: 'UserAddOutlined',
                component: './AllResources/AllResources',
              },
              {
                path: '/pipeline',
                name: 'Pipeline',
                icon: 'CheckSquareOutlined',
                component: './Pipeline',
              },
              {
                path: '/admin',
                name: 'Admin',
                icon: 'ThunderboltOutlined',
                // access: 'canViewUserManagement',
                authority: ['ADMIN'],
                routes: [
                  {
                    path: '/admin/divisions',
                    name: 'Divisions',
                    access: 'canViewDashboard',
                    component: './Division/DivisionList',
                  },
                  {
                    path: '/admin/levels',
                    name: 'Levels',
                    access: 'canViewDashboard',
                    component: './Admin/Levels/Levels',
                  },
                  {
                    path: '/admin/skills',
                    name: 'Skills',
                    access: `canViewDashboard`,
                    component: './Admin/Skills/Skills',
                  },
                  {
                    path: '/admin/manage-target',
                    name: 'Manage Targets',
                    icon: 'MailOutlined',
                    access: 'canViewDashboard',
                    component: './Targets/TargetList',
                  },
                  {
                    path: '/admin/clients',
                    name: 'Clients',
                    access: `canViewDashboard`,
                    component: './Admin/Clients/Clients',
                  },
                  {
                    path: '/admin/status',
                    name: 'Status Management',
                    component: './Status/StatusList',
                  },
                  {
                    path: '/admin/tag-resources',
                    name: 'Tag Resources',
                    access: 'canViewDashboard',
                    component: './Admin/TagResources/TagResources',
                  },
                  {
                    path: '/admin/resources',
                    name: 'Resource Upload',
                    access: 'canViewDashboard',
                    component: './Admin/Resources/Resources',
                  },

                ],
              },
              {
                path: '/role-permission-management',
                name: 'Role Management',
                icon: 'LockOutlined',
                access: 'canViewRoleManagement',
                component: './RolePermissionManagement/UserRoles',
              },
              {
                path: '/role-permission-management/:roleId/:userRole',
                name: '',
                hideInMenu: true,
                access: 'canViewRoleManagement',
                component: './RolePermissionManagement/PermissionList',
              },
              {
                path: '/settings',
                name: 'Settings',
                icon: 'SettingOutlined',
                authority: ['ADMIN', 'MANAGER'],
                routes: [
                  {
                    path: '/settings/user-management',
                    name: 'User Management',
                    icon: 'UsergroupAddOutlined',
                    access: 'canViewUserManagement',
                    component: './UserManagement/UserList',
                  },
                  {
                    path: '/settings/account-settings',
                    name: 'Account Settings',
                    component: './Profile/Profile',
                    access: 'canViewProfile',
                  },
                  {
                    path: '/settings/reset-user-passwords',
                    name: 'Password Management',
                    icon: 'user',
                    component: './Settings/ResetUserPasswords',
                    access: 'canViewResetUserPassword',
                  },
                  {
                    path: '/settings/company-configurations',
                    name: 'Company Configurations',
                    component: './Settings/CompanyConfigurations',
                    access: 'canViewCommonHoliday',
                  },
                  {
                    path: '/settings/common-holidays',
                    name: 'Common Holidays',
                    component: './Holidays/HolidayList',
                    access: 'canViewCompanyConfiguration',
                  },
                ],
              },
              {
                path: '/account/profile',
                name: 'Profile',
                icon: 'user',
                component: './Profile/Profile',
                access: 'canViewProfile',
                hideInMenu: true,
              },
              {
                path: '/system-configurations',
                name: 'System Configurations',
                icon: 'SettingOutlined',
                authority: ['SUPER_ADMIN'],
                routes: [
                  {
                    path: '/system-configurations/user-management',
                    name: 'User Management',
                    icon: 'UsergroupAddOutlined',
                    // access: 'canViewUserManagement',
                    // authority: ['ADMIN', 'MANAGER'],
                    component: './UserManagement/UserList',
                  },
                  {
                    path: '/system-configurations/theme',
                    name: 'Theme',
                    icon: 'SettingOutlined',
                    authority: ['SUPER_ADMIN'],
                    component: './SystemConfigurations/Theme',
                  },
                  {
                    path: '/system-configurations/audit-trail',
                    name: 'Audit Trail',
                    authority: ['SUPER_ADMIN'],
                    component: './Settings/AuditTrail',
                  },
                  {
                    path: '/system-configurations/privacy-terms',
                    name: 'Privacy and Terms',
                    icon: 'SettingOutlined',
                    authority: ['SUPER_ADMIN'],
                    component: './SystemConfigurations/Privacy',
                  },
                ],
              },
              {
                component: './403',
                name: '403',
                path: './403',
                hideInMenu: true,
              },
              {
                component: './401',
                name: '401',
                path: './401',
                hideInMenu: true,
              },
              {
                component: './404',
              },
            ],
          },
          {
            component: './404',
          },
        ],
      },
    ],
  },
  {
    component: './404',
  },
  {
    component: './404',
  },
];
