"use client";
import { useState, useEffect, useMemo } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Users, UserPlus, Search, Filter, Download, Activity,
  TrendingUp, Shield, Mail, Phone, MapPin, Calendar,
  MoreVertical, Edit, Trash2, Eye, Lock, Unlock,
  CheckCircle, XCircle, AlertCircle, Clock, BarChart3,
  UserCheck, UserX, Settings, RefreshCw, ChevronDown,
  Crown, Star, Zap, Target, PieChart, LineChart,
  MessageSquare, Globe, Key, Bell, ShieldCheck,
  HardDrive, Cpu, Database, Network, CreditCard,
  Smartphone, Tablet, Laptop, Monitor, Watch,
  Upload, DownloadCloud, Copy, QrCode, Scan,
  BarChart4, Users2, CalendarDays, Timer,
  ArrowUpRight, ArrowDownRight, Sparkles,
  Building2, MailCheck, PhoneCall, MapPinHouse, Grid3x3, List
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';

type User = {
  id: number;
  avatar: string;
  name: string;
  email: string;
  username: string;
  role: string;
  lastLogin: string;
  status: string;
  bio?: string;
  phone?: string;
  location?: string;
  joinDate?: string;
  social?: {
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
  twoFactor?: boolean;
  permissions?: string[];
  loginCount?: number;
  lastActivity?: string;
  department?: string;
  performance?: {
    score: number;
    trend: 'up' | 'down';
    change: number;
  };
  devices?: {
    type: string;
    lastUsed: string;
    os: string;
  }[];
  security?: {
    lastPasswordChange: string;
    failedAttempts: number;
    trustedDevices: number;
  };
};

type ActivityLog = {
  id: number;
  date: string;
  actionType: string;
  description: string;
  ipAddress: string;
  userId: number;
  userName: string;
  userAvatar: string;
  severity: 'low' | 'medium' | 'high';
  location?: string;
  device?: string;
};

type Stats = {
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
  avgLoginTime: string;
  userGrowth: number;
  activeSessions: number;
  securityScore: number;
};

export default function ModernUserManagement() {
  const { isDark } = useTheme();
  const [users, setUsers] = useState<User[]>([
    {
      id: 1,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
      name: "John Anderson",
      email: "john.anderson@company.com",
      username: "johna",
      role: "Super Admin",
      status: "Active",
      lastLogin: "2 hours ago",
      phone: "+1 (555) 123-4567",
      location: "New York, USA",
      joinDate: "2023-01-15",
      bio: "Senior system administrator with 10+ years experience in enterprise infrastructure management.",
      twoFactor: true,
      loginCount: 1247,
      lastActivity: "Editing user permissions",
      department: "IT & Security",
      performance: {
        score: 94,
        trend: 'up',
        change: 12
      },
      devices: [
        { type: "MacBook Pro", lastUsed: "2 hours ago", os: "macOS 14.0" },
        { type: "iPhone 15 Pro", lastUsed: "1 hour ago", os: "iOS 17.1" }
      ],
      security: {
        lastPasswordChange: "2 weeks ago",
        failedAttempts: 0,
        trustedDevices: 3
      }
    },
    {
      id: 2,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
      name: "Sarah Mitchell",
      email: "sarah.mitchell@company.com",
      username: "sarahm",
      role: "Admin",
      status: "Active",
      lastLogin: "5 hours ago",
      phone: "+1 (555) 234-5678",
      location: "Los Angeles, USA",
      joinDate: "2023-03-22",
      bio: "Content manager and team lead with expertise in digital strategy and team coordination.",
      twoFactor: true,
      loginCount: 892,
      lastActivity: "Managing content workflow",
      department: "Marketing",
      performance: {
        score: 88,
        trend: 'up',
        change: 8
      },
      devices: [
        { type: "Dell XPS", lastUsed: "5 hours ago", os: "Windows 11" },
        { type: "Samsung Galaxy", lastUsed: "3 hours ago", os: "Android 14" }
      ],
      security: {
        lastPasswordChange: "1 month ago",
        failedAttempts: 2,
        trustedDevices: 2
      }
    },
    {
      id: 3,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Michael",
      name: "Michael Chen",
      email: "michael.chen@company.com",
      username: "michaelc",
      role: "Editor",
      status: "Active",
      lastLogin: "1 day ago",
      phone: "+1 (555) 345-6789",
      location: "San Francisco, USA",
      joinDate: "2023-05-10",
      bio: "Technical writer and documentation specialist focused on creating comprehensive user guides.",
      twoFactor: false,
      loginCount: 456,
      lastActivity: "Updated API documentation",
      department: "Documentation",
      performance: {
        score: 76,
        trend: 'down',
        change: 5
      },
      devices: [
        { type: "MacBook Air", lastUsed: "1 day ago", os: "macOS 13.5" }
      ],
      security: {
        lastPasswordChange: "3 months ago",
        failedAttempts: 5,
        trustedDevices: 1
      }
    },
    {
      id: 4,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emma",
      name: "Emma Davis",
      email: "emma.davis@company.com",
      username: "emmad",
      role: "Contributor",
      status: "Inactive",
      lastLogin: "3 days ago",
      phone: "+1 (555) 456-7890",
      location: "Chicago, USA",
      joinDate: "2023-07-18",
      bio: "Marketing content creator specializing in social media campaigns and brand storytelling.",
      twoFactor: false,
      loginCount: 234,
      lastActivity: "Created blog post",
      department: "Content",
      performance: {
        score: 65,
        trend: 'down',
        change: 15
      },
      devices: [
        { type: "iPad Pro", lastUsed: "3 days ago", os: "iPadOS 17" }
      ],
      security: {
        lastPasswordChange: "2 months ago",
        failedAttempts: 1,
        trustedDevices: 2
      }
    },
    {
      id: 5,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David",
      name: "David Kim",
      email: "david.kim@company.com",
      username: "davidk",
      role: "Viewer",
      status: "Active",
      lastLogin: "12 hours ago",
      phone: "+1 (555) 567-8901",
      location: "Seattle, USA",
      joinDate: "2023-09-05",
      bio: "Product analyst with focus on user behavior analytics and feature optimization.",
      twoFactor: true,
      loginCount: 678,
      lastActivity: "Viewed analytics dashboard",
      department: "Analytics",
      performance: {
        score: 82,
        trend: 'up',
        change: 6
      },
      devices: [
        { type: "ThinkPad", lastUsed: "12 hours ago", os: "Windows 11" },
        { type: "Google Pixel", lastUsed: "8 hours ago", os: "Android 14" }
      ],
      security: {
        lastPasswordChange: "3 weeks ago",
        failedAttempts: 0,
        trustedDevices: 2
      }
    }
  ]);

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([
    {
      id: 1,
      date: "2025-11-01 14:32:15",
      actionType: "login",
      description: "User logged in successfully from new device",
      ipAddress: "192.168.1.100",
      userId: 1,
      userName: "John Anderson",
      userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
      severity: "low",
      location: "New York, USA",
      device: "MacBook Pro (Chrome)"
    },
    {
      id: 2,
      date: "2025-11-01 13:15:42",
      actionType: "update",
      description: "Updated user permissions for Editor role",
      ipAddress: "192.168.1.101",
      userId: 2,
      userName: "Sarah Mitchell",
      userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
      severity: "medium",
      location: "Los Angeles, USA",
      device: "Windows PC (Firefox)"
    },
    {
      id: 3,
      date: "2025-11-01 11:22:33",
      actionType: "create",
      description: "Created new user account with Admin privileges",
      ipAddress: "192.168.1.102",
      userId: 1,
      userName: "John Anderson",
      userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
      severity: "high",
      location: "New York, USA",
      device: "iPhone (Safari)"
    },
    {
      id: 4,
      date: "2025-11-01 09:45:18",
      actionType: "delete",
      description: "Removed inactive user account and all associated data",
      ipAddress: "192.168.1.100",
      userId: 2,
      userName: "Sarah Mitchell",
      userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
      severity: "high",
      location: "Los Angeles, USA",
      device: "MacBook Pro (Chrome)"
    },
    {
      id: 5,
      date: "2025-10-31 18:30:55",
      actionType: "login",
      description: "User logged in successfully",
      ipAddress: "192.168.1.105",
      userId: 5,
      userName: "David Kim",
      userAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David",
      severity: "low",
      location: "Seattle, USA",
      device: "Android (Chrome Mobile)"
    }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [sortConfig, setSortConfig] = useState<{key: keyof User; direction: 'asc' | 'desc'} | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Enhanced Statistics calculation
  const stats: Stats = useMemo(() => {
    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.status === 'Active').length;
    const newUsersThisMonth = users.filter(u => {
      const joinDate = new Date(u.joinDate || '');
      const now = new Date();
      return joinDate.getMonth() === now.getMonth() && joinDate.getFullYear() === now.getFullYear();
    }).length;

    const userGrowth = ((newUsersThisMonth / totalUsers) * 100) || 0;
    const activeSessions = users.filter(u => u.lastLogin.includes('hour') || u.lastLogin.includes('minute')).length;
    const securityScore = Math.round((users.filter(u => u.twoFactor).length / totalUsers) * 100);

    return {
      totalUsers,
      activeUsers,
      newUsersThisMonth,
      avgLoginTime: "4.2 hours",
      userGrowth,
      activeSessions,
      securityScore
    };
  }, [users]);

  // Enhanced filtering and sorting
  const filteredUsers = useMemo(() => {
    const filtered = users.filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          user.department?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = roleFilter === 'all' || user.role.toLowerCase() === roleFilter.toLowerCase();
      const matchesStatus = statusFilter === 'all' || user.status.toLowerCase() === statusFilter.toLowerCase();
      const matchesDepartment = departmentFilter === 'all' || user.department?.toLowerCase() === departmentFilter.toLowerCase();
      
      return matchesSearch && matchesRole && matchesStatus && matchesDepartment;
    });

    if (sortConfig) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key] ?? '';
        const bValue = b[sortConfig.key] ?? '';

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [users, searchQuery, roleFilter, statusFilter, departmentFilter, sortConfig]);

  const handleSort = (key: keyof User) => {
    setSortConfig(current => {
      if (!current || current.key !== key) {
        return { key, direction: 'asc' };
      }
      if (current.direction === 'asc') {
        return { key, direction: 'desc' };
      }
      return null;
    });
  };

  const handleSelectUser = (userId: number) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(u => u.id));
    }
  };

  const handleViewUser = (user: User) => {
    setViewingUser(user);
    setIsDetailDialogOpen(true);
  };

  // Enhanced Badge Components
  const getStatusBadge = (status: string) => {
    const config = {
      active: { variant: "default" as const, icon: CheckCircle, color: "text-green-500", bg: "bg-green-500/10" },
      inactive: { variant: "secondary" as const, icon: Clock, color: "text-gray-500", bg: "bg-gray-500/10" },
      banned: { variant: "destructive" as const, icon: XCircle, color: "text-red-500", bg: "bg-red-500/10" }
    };
    
    const statusConfig = config[status.toLowerCase() as keyof typeof config] || config.inactive;
    const Icon = statusConfig.icon;
    
    return (
      <Badge variant={statusConfig.variant} className={`gap-1 ${statusConfig.bg} border-0`}>
        <Icon className="w-3 h-3" />
        {status}
      </Badge>
    );
  };

  const getRoleBadge = (role: string) => {
    const config = {
      'super admin': {
        light: 'bg-purple-500/10 text-purple-700 border-purple-200',
        dark: 'bg-purple-500/20 text-purple-300 border-purple-600',
        icon: Crown
      },
      'admin': {
        light: 'bg-blue-500/10 text-blue-700 border-blue-200',
        dark: 'bg-blue-500/20 text-blue-300 border-blue-600',
        icon: UserCheck
      },
      'editor': {
        light: 'bg-green-500/10 text-green-700 border-green-200',
        dark: 'bg-green-500/20 text-green-300 border-green-600',
        icon: Edit
      },
      'contributor': {
        light: 'bg-yellow-500/10 text-yellow-700 border-yellow-200',
        dark: 'bg-yellow-500/20 text-yellow-300 border-yellow-600',
        icon: Users
      },
      'viewer': {
        light: 'bg-gray-500/10 text-gray-700 border-gray-200',
        dark: 'bg-gray-500/20 text-gray-300 border-gray-600',
        icon: Eye
      }
    };

    const roleConfig = config[role.toLowerCase() as keyof typeof config] || config.viewer;
    const Icon = roleConfig.icon;

    return (
      <Badge className={`${isDark ? roleConfig.dark : roleConfig.light} border gap-1`} variant="outline">
        <Icon className="w-3 h-3" />
        {role}
      </Badge>
    );
  };

  const getActionBadge = (actionType: string) => {
    const config = {
      login: { color: 'bg-blue-500/10 text-blue-700 border-blue-200', icon: Lock },
      create: { color: 'bg-green-500/10 text-green-700 border-green-200', icon: UserPlus },
      update: { color: 'bg-yellow-500/10 text-yellow-700 border-yellow-200', icon: Edit },
      delete: { color: 'bg-red-500/10 text-red-700 border-red-200', icon: Trash2 }
    };
    
    const actionConfig = config[actionType.toLowerCase() as keyof typeof config];
    if (!actionConfig) return <Badge>{actionType}</Badge>;
    
    const Icon = actionConfig.icon;
    
    return (
      <Badge className={`${actionConfig.color} gap-1`} variant="outline">
        <Icon className="w-3 h-3" />
        {actionType}
      </Badge>
    );
  };

  const getSeverityBadge = (severity: string) => {
    const config = {
      low: { color: 'bg-green-500/10 text-green-700 border-green-200', icon: CheckCircle },
      medium: { color: 'bg-yellow-500/10 text-yellow-700 border-yellow-200', icon: AlertCircle },
      high: { color: 'bg-red-500/10 text-red-700 border-red-200', icon: Shield }
    };
    
    const severityConfig = config[severity.toLowerCase() as keyof typeof config] || config.low;
    const Icon = severityConfig.icon;
    
    return (
      <Badge className={`${severityConfig.color} gap-1`} variant="outline">
        <Icon className="w-3 h-3" />
        {severity.charAt(0).toUpperCase() + severity.slice(1)}
      </Badge>
    );
  };

  // Enhanced Performance Indicator
  const PerformanceIndicator = ({ score, trend, change }: { score: number; trend: 'up' | 'down'; change: number }) => (
    <div className="flex items-center gap-2">
      <div className={`flex-1 ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2`}>
        <div
          className={`h-2 rounded-full transition-all duration-500 ${
            score >= 80 ? 'bg-green-500' :
            score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
          }`}
          style={{ width: `${score}%` }}
        />
      </div>
      <div className="flex items-center gap-1 text-xs font-medium">
        {trend === 'up' ? (
          <ArrowUpRight className="w-3 h-3 text-green-500" />
        ) : (
          <ArrowDownRight className="w-3 h-3 text-red-500" />
        )}
        <span className={trend === 'up' ? 'text-green-600' : 'text-red-600'}>
          {change}%
        </span>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen relative overflow-hidden border-t ${
      isDark
        ? 'bg-slate-900 text-white border-slate-800'
        : 'bg-gradient-to-br from-white via-gray-50 to-gray-100 text-gray-900 border-gray-200'
    } p-6`}>
      <div className="max-w-8xl mx-auto space-y-6">
        {/* Enhanced Header Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  User Management
                </h1>
                <p className="text-lg text-slate-600 mt-1">Advanced user administration and analytics</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" className="gap-2 border-2 shadow-sm">
              <Download className="w-4 h-4" />
              Export Report
            </Button>
            <Button className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/50" onClick={() => setIsDialogOpen(true)}>
              <UserPlus className="w-4 h-4" />
              Add New User
            </Button>
          </div>
        </div>

        {/* Enhanced Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className={`relative overflow-hidden border shadow-lg hover:shadow-xl transition-all duration-300 group backdrop-blur-sm ${
            isDark
              ? 'bg-gray-900 border-gray-800 hover:border-gray-700'
              : 'bg-white border-gray-200 hover:border-gray-300'
          }`}>
            <div className={`absolute inset-0 bg-gradient-to-br from-blue-500 to-blue-600 opacity-5 group-hover:opacity-10 transition-opacity`}></div>
            <CardContent className="p-6 relative">
              <div className="absolute top-4 right-4 opacity-20">
                <Users2 className="w-12 h-12 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Total Users</p>
                  <h3 className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{stats.totalUsers}</h3>
                </div>
                <div className={`p-3 rounded-xl backdrop-blur-sm ${isDark ? 'bg-blue-500/20' : 'bg-blue-50'}`}>
                  <Database className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div className={`mt-4 flex items-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <TrendingUp className="w-4 h-4 mr-1" />
                <span>All registered users</span>
              </div>
            </CardContent>
          </Card>

          <Card className={`relative overflow-hidden border shadow-lg hover:shadow-xl transition-all duration-300 group backdrop-blur-sm ${
            isDark
              ? 'bg-gray-900 border-gray-800 hover:border-gray-700'
              : 'bg-white border-gray-200 hover:border-gray-300'
          }`}>
            <div className={`absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 opacity-5 group-hover:opacity-10 transition-opacity`}></div>
            <CardContent className="p-6 relative">
              <div className="absolute top-4 right-4 opacity-20">
                <UserCheck className="w-12 h-12 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Active Users</p>
                  <h3 className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{stats.activeUsers}</h3>
                </div>
                <div className={`p-3 rounded-xl backdrop-blur-sm ${isDark ? 'bg-green-500/20' : 'bg-green-50'}`}>
                  <Activity className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <div className={`mt-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <span>{((stats.activeUsers / stats.totalUsers) * 100).toFixed(0)}% of total</span>
              </div>
            </CardContent>
          </Card>

          <Card className={`relative overflow-hidden border shadow-lg hover:shadow-xl transition-all duration-300 group backdrop-blur-sm ${
            isDark
              ? 'bg-gray-900 border-gray-800 hover:border-gray-700'
              : 'bg-white border-gray-200 hover:border-gray-300'
          }`}>
            <div className={`absolute inset-0 bg-gradient-to-br from-purple-500 to-indigo-600 opacity-5 group-hover:opacity-10 transition-opacity`}></div>
            <CardContent className="p-6 relative">
              <div className="absolute top-4 right-4 opacity-20">
                <TrendingUp className="w-12 h-12 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>New This Month</p>
                  <h3 className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{stats.newUsersThisMonth}</h3>
                </div>
                <div className={`p-3 rounded-xl backdrop-blur-sm ${isDark ? 'bg-purple-500/20' : 'bg-purple-50'}`}>
                  <Sparkles className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
              </div>
              <div className={`mt-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <span>+{stats.userGrowth.toFixed(1)}% growth</span>
              </div>
            </CardContent>
          </Card>

          <Card className={`relative overflow-hidden border shadow-lg hover:shadow-xl transition-all duration-300 group backdrop-blur-sm ${
            isDark
              ? 'bg-gray-900 border-gray-800 hover:border-gray-700'
              : 'bg-white border-gray-200 hover:border-gray-300'
          }`}>
            <div className={`absolute inset-0 bg-gradient-to-br from-orange-500 to-red-600 opacity-5 group-hover:opacity-10 transition-opacity`}></div>
            <CardContent className="p-6 relative">
              <div className="absolute top-4 right-4 opacity-20">
                <ShieldCheck className="w-12 h-12 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Security Score</p>
                  <h3 className={`text-3xl font-bold mt-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{stats.securityScore}%</h3>
                </div>
                <div className={`p-3 rounded-xl backdrop-blur-sm ${isDark ? 'bg-orange-500/20' : 'bg-orange-50'}`}>
                  <Shield className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
              </div>
              <div className={`mt-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                <span>System security rating</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className={`backdrop-blur-sm p-1 rounded-2xl border ${
            isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white/50 border-gray-200'
          }`}>
            <TabsTrigger
              value="overview"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-600/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden lg:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger
              value="users"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span className="hidden lg:inline">Users</span>
            </TabsTrigger>
            <TabsTrigger
              value="activity"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span className="hidden lg:inline">Activity Log</span>
            </TabsTrigger>
            <TabsTrigger
              value="security"
              className={`gap-2 py-1 rounded-xl transition-all duration-200 hover:shadow-lg ${
                isDark
                  ? 'hover:bg-gray-700/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-400 data-[state=inactive]:hover:text-gray-300'
                  : 'hover:bg-gray-100/50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-900'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span className="hidden lg:inline">Security</span>
            </TabsTrigger>
          </TabsList>

          {/* Enhanced Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className={`border-0 shadow-lg backdrop-blur-sm lg:col-span-2 ${
                isDark
                  ? 'bg-slate-800/50 border-slate-700'
                  : 'bg-white/80 border-gray-200'
              }`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                    User Analytics Dashboard
                  </CardTitle>
                  <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>Comprehensive overview of user metrics and performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className={`flex justify-between text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                          <span className="font-medium">Active Sessions</span>
                          <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>{stats.activeSessions}</span>
                        </div>
                        <Progress value={(stats.activeSessions / stats.totalUsers) * 100} className="h-2" />
                      </div>
                      <div className="space-y-2">
                        <div className={`flex justify-between text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                          <span className="font-medium">Avg. Login Time</span>
                          <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>{stats.avgLoginTime}</span>
                        </div>
                        <Progress value={75} className="h-2" />
                      </div>
                    </div>

                    <div>
                      <h4 className={`font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>User Distribution by Role</h4>
                      <div className="space-y-4">
                        {['Super Admin', 'Admin', 'Editor', 'Contributor', 'Viewer'].map(role => {
                          const count = users.filter(u => u.role === role).length;
                          const percentage = (count / users.length) * 100;
                          return (
                            <div key={role} className="space-y-2">
                              <div className={`flex justify-between text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                <span className="font-medium">{role}</span>
                                <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>{count} users ({percentage.toFixed(0)}%)</span>
                              </div>
                              <div className={`w-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2`}>
                                <div
                                  className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className={`border-0 shadow-lg backdrop-blur-sm ${
                isDark
                  ? 'bg-slate-800/50 border-slate-700'
                  : 'bg-white/80 border-gray-200'
              }`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    <Activity className="w-5 h-5 text-green-600" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {activityLogs.slice(0, 5).map(log => (
                      <div key={log.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                        <Avatar className="w-8 h-8 ring-2 ring-slate-100">
                          <AvatarImage src={log.userAvatar} />
                          <AvatarFallback>{log.userName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-medium">{log.userName}</p>
                            {getSeverityBadge(log.severity)}
                          </div>
                          <p className={`text-xs truncate ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{log.description}</p>
                          <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{log.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Performance Metrics */}
            <Card className={`border-0 shadow-lg backdrop-blur-sm ${
              isDark
                ? 'bg-slate-800/50 border-slate-700'
                : 'bg-white/80 border-gray-200'
            }`}>
              <CardHeader>
                <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  <Target className="w-5 h-5 text-purple-600" />
                  User Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  {users.slice(0, 5).map(user => (
                    <div key={user.id} className={`text-center p-4 rounded-lg ${isDark ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
                      <Avatar className="w-12 h-12 mx-auto mb-2 ring-2 ring-white shadow-sm">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <p className={`font-semibold text-sm mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{user.name.split(' ')[0]}</p>
                      <PerformanceIndicator
                        score={user.performance?.score || 0}
                        trend={user.performance?.trend || 'up'}
                        change={user.performance?.change || 0}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Enhanced Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <Card className={`border-0 shadow-lg backdrop-blur-sm ${
              isDark
                ? 'bg-slate-800/50 border-slate-700'
                : 'bg-white/80 border-gray-200'
            }`}>
              <CardHeader>
                <div className="flex flex-col lg:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <Input
                      placeholder="Search users by name, email, username, or department..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`pl-10 ${isDark ? 'bg-gray-800/50 border-gray-700 text-white' : 'bg-white/50 border-2'} h-12 text-lg`}
                    />
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className={`w-[140px] ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white/50 border-2'} h-12`}>
                        <Filter className="w-4 h-4 mr-2" />
                        <SelectValue placeholder="Role" />
                      </SelectTrigger>
                      <SelectContent className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Roles</SelectItem>
                        <SelectItem value="super admin" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Super Admin</SelectItem>
                        <SelectItem value="admin" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Admin</SelectItem>
                        <SelectItem value="editor" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Editor</SelectItem>
                        <SelectItem value="contributor" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Contributor</SelectItem>
                        <SelectItem value="viewer" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Viewer</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className={`w-[140px] ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white/50 border-2'} h-12`}>
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Status</SelectItem>
                        <SelectItem value="active" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Active</SelectItem>
                        <SelectItem value="inactive" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Inactive</SelectItem>
                        <SelectItem value="banned" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Banned</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                      <SelectTrigger className={`w-[160px] ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white/50 border-2'} h-12`}>
                        <Building2 className="w-4 h-4 mr-2" />
                        <SelectValue placeholder="Department" />
                      </SelectTrigger>
                      <SelectContent className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}>
                        <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Departments</SelectItem>
                        <SelectItem value="it & security" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>IT & Security</SelectItem>
                        <SelectItem value="marketing" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Marketing</SelectItem>
                        <SelectItem value="documentation" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Documentation</SelectItem>
                        <SelectItem value="content" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Content</SelectItem>
                        <SelectItem value="analytics" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Analytics</SelectItem>
                      </SelectContent>
                    </Select>

                    <div className={`flex border-2 rounded-lg overflow-hidden ${
                      isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    }`}>
                      <Button
                        variant={viewMode === 'table' ? 'default' : 'ghost'}
                        size="icon"
                        onClick={() => setViewMode('table')}
                        className={`rounded-none h-12 w-12 relative ${
                          viewMode === 'table'
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                            : isDark
                              ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                        }`}
                      >
                        <List className="w-4 h-4" />
                        
                      </Button>
                      <Button
                        variant={viewMode === 'grid' ? 'default' : 'ghost'}
                        size="icon"
                        onClick={() => setViewMode('grid')}
                        className={`rounded-none h-12 w-12 relative ${
                          viewMode === 'grid'
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                            : isDark
                              ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                        }`}
                      >
                        <Grid3x3 className="w-4 h-4" />
                       
                      </Button>
                    </div>
                  </div>
                </div>

                {selectedUsers.length > 0 && (
                  <div className={`flex items-center gap-2 mt-4 p-4 rounded-xl border ${
                    isDark
                      ? 'bg-blue-500/10 border-blue-500/20'
                      : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'
                  }`}>
                    <div className="p-2 bg-blue-600 rounded-lg">
                      <UserCheck className="w-5 h-5 text-white" />
                    </div>
                    <span className={`font-semibold ${isDark ? 'text-blue-300' : 'text-blue-900'}`}>
                      {selectedUsers.length} user{selectedUsers.length > 1 ? 's' : ''} selected
                    </span>
                    <div className="flex gap-2 ml-auto">
                      <Button size="sm" variant="outline" className={`gap-1 ${isDark ? 'border-gray-700' : 'border-2'}`}>
                        <Mail className="w-3 h-3" />
                        Send Email
                      </Button>
                      <Button size="sm" variant="outline" className={`gap-1 ${isDark ? 'border-gray-700' : 'border-2'}`}>
                        <Lock className="w-3 h-3" />
                        Bulk Action
                      </Button>
                      <Button size="sm" variant="destructive" className="gap-1">
                        <Trash2 className="w-3 h-3" />
                        Delete Selected
                      </Button>
                    </div>
                  </div>
                )}
              </CardHeader>
              
              <CardContent>
                {viewMode === 'table' ? (
                  <div className="rounded-lg border border-slate-200 overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className={isDark ? 'bg-gray-800/50' : 'bg-slate-50/50'}>
                          <TableHead className="w-12">
                            <Checkbox
                              checked={selectedUsers.length === filteredUsers.length}
                              onCheckedChange={handleSelectAll}
                              className={`${isDark ? 'border-gray-300 bg-gray-600 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2`}
                            />
                          </TableHead>
                          <TableHead>User</TableHead>
                          <TableHead>Department</TableHead>
                          <TableHead className="cursor-pointer" onClick={() => handleSort('role')}>
                            <div className="flex items-center gap-1">
                              Role
                              <ChevronDown className="w-4 h-4" />
                            </div>
                          </TableHead>
                          <TableHead>Performance</TableHead>
                          <TableHead>Activity</TableHead>
                          <TableHead className="cursor-pointer" onClick={() => handleSort('status')}>
                            <div className="flex items-center gap-1">
                              Status
                              <ChevronDown className="w-4 h-4" />
                            </div>
                          </TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredUsers.map((user) => (
                          <TableRow key={user.id} className={`hover:bg-slate-50/50 group ${isDark ? 'hover:bg-gray-800/50' : ''}`}>
                            <TableCell>
                            <Checkbox
                              checked={selectedUsers.includes(user.id)}
                              onCheckedChange={() => handleSelectUser(user.id)}
                              className={`border-2 ${
                                isDark
                                  ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600'
                                  : 'border-gray-300 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600'
                              }`}
                            />
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className={`w-10 h-10 ring-2 transition-all ${
                                  isDark
                                    ? 'ring-gray-600 group-hover:ring-blue-400'
                                    : 'ring-slate-100 group-hover:ring-blue-100'
                                }`}>
                                  <AvatarImage src={user.avatar} alt={user.name} />
                                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                                    {user.name.split(' ').map(n => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <div className={`font-semibold transition-colors ${
                                    isDark
                                      ? 'text-white group-hover:text-blue-400'
                                      : 'text-slate-900 group-hover:text-blue-600'
                                  }`}>{user.name}</div>
                                  <div className={`text-xs ${
                                    isDark ? 'text-gray-400' : 'text-slate-500'
                                  }`}>@{user.username}</div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className={`text-sm ${
                                isDark ? 'text-gray-400' : 'text-slate-600'
                              }`}>{user.department}</div>
                            </TableCell>
                            <TableCell>{getRoleBadge(user.role)}</TableCell>
                            <TableCell>
                              <div className="w-32">
                                <PerformanceIndicator 
                                  score={user.performance?.score || 0} 
                                  trend={user.performance?.trend || 'up'} 
                                  change={user.performance?.change || 0} 
                                />
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className={`text-sm ${
                                  isDark ? 'text-gray-300' : 'text-slate-600'
                                }`}>{user.lastLogin}</div>
                                <div className={`text-xs ${
                                  isDark ? 'text-gray-400' : 'text-slate-500'
                                }`}>{user.loginCount} logins</div>
                              </div>
                            </TableCell>
                            <TableCell>{getStatusBadge(user.status)}</TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className={`w-48 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                                  <DropdownMenuLabel className={`border-b-2 pb-2 mb-1 ${isDark ? 'border-gray-300 text-gray-300' : 'border-gray-300 text-gray-700'} font-semibold`}>Actions</DropdownMenuLabel>
                                  <DropdownMenuSeparator/>
                                  <DropdownMenuItem onClick={() => handleViewUser(user)} className={`gap-2 ${isDark ? 'hover:bg-gray-700 focus:bg-gray-700' : 'hover:bg-gray-100 focus:bg-gray-100'} transition-colors`}>
                                    <Eye className="w-4 h-4" />
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => {
                                    setEditingUser(user);
                                    setIsDialogOpen(true);
                                  }} className={`gap-2 ${isDark ? 'hover:bg-gray-700 focus:bg-gray-700' : 'hover:bg-gray-100 focus:bg-gray-100'} transition-colors`}>
                                    <Edit className="w-4 h-4" />
                                    Edit User
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className={`gap-2 ${isDark ? 'hover:bg-gray-700 focus:bg-gray-700' : 'hover:bg-gray-100 focus:bg-gray-100'} transition-colors`}>
                                    <Mail className="w-4 h-4" />
                                    Send Email
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className={`gap-2 ${isDark ? 'hover:bg-gray-700 focus:bg-gray-700' : 'hover:bg-gray-100 focus:bg-gray-100'} transition-colors`}>
                                    {user.status === 'Active' ? (
                                      <>
                                        <Lock className="w-4 h-4" />
                                        Deactivate
                                      </>
                                    ) : (
                                      <>
                                        <Unlock className="w-4 h-4" />
                                        Activate
                                      </>
                                    )}
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator className={`${isDark ? 'border-gray-600' : 'border-gray-200'}`} />
                                  <DropdownMenuItem className={`gap-2 ${isDark ? 'hover:bg-red-900/50 focus:bg-red-900/50 text-red-400' : 'hover:bg-red-50 focus:bg-red-50 text-red-600'} transition-colors`}>
                                    <Trash2 className="w-4 h-4" />
                                    Delete User
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  /* Grid View */
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredUsers.map((user) => (
                      <Card key={user.id} className={`border-0 shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden ${
                        isDark
                          ? 'bg-slate-700/50 border-slate-700'
                          : 'bg-white/80 border-gray-200'
                      }`}>
                        <CardContent className="p-0">
                          <div className="relative">
                            <div className={`p-6 bg-gradient-to-br ${isDark ? 'from-gray-800 to-gray-900' : 'from-slate-50 to-slate-100'} flex items-center justify-center h-32 relative overflow-hidden`}>
                              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 group-hover:from-blue-500/10 group-hover:to-purple-500/10 transition-all duration-300"></div>
                              <Avatar className={`w-16 h-16 ring-4 ${isDark ? 'ring-gray-700' : 'ring-white'} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                <AvatarImage src={user.avatar} />
                                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-lg">
                                  {user.name.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                            </div>
                            
                            <div className="absolute top-3 right-3">
                              <Checkbox
                                checked={selectedUsers.includes(user.id)}
                                onCheckedChange={() => handleSelectUser(user.id)}
                                className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300 '}`}
                              />
                            </div>
                          </div>
                          
                          <div className="p-6 space-y-4">
                            <div>
                              <h3 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-slate-900'} group-hover:text-blue-600 transition-colors text-center`}>
                                {user.name}
                              </h3>
                              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-slate-600'} text-center`}>@{user.username}</p>
                            </div>

                            <div className="flex items-center justify-between">
                              {getRoleBadge(user.role)}
                              {getStatusBadge(user.status)}
                            </div>

                            <div className="space-y-2">
                              <div className="flex justify-between text-xs">
                                <span className={`${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Performance</span>
                                <span className={`font-medium ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>{user.performance?.score}%</span>
                              </div>
                              <PerformanceIndicator
                                score={user.performance?.score || 0}
                                trend={user.performance?.trend || 'up'}
                                change={user.performance?.change || 0}
                              />
                            </div>

                            <div className="pt-4 border-t flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className={`flex-1 ${isDark ? 'border-gray-700 bg-gray-600 hover:bg-gray-700' : 'border-2'}`}
                                onClick={() => handleViewUser(user)}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className={`${isDark ? 'border-gray-700 bg-gray-600 hover:bg-gray-700' : 'border-2'}`}
                                onClick={() => {
                                  setEditingUser(user);
                                  setIsDialogOpen(true);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
                
                {filteredUsers.length === 0 && (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 mx-auto text-slate-300 mb-3" />
                    <p className="text-slate-600 font-medium text-lg">No users found</p>
                    <p className="text-sm text-slate-500">Try adjusting your search or filters</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Enhanced Activity Log Tab */}
          <TabsContent value="activity" className="space-y-6">
            <Card className={`border-0 shadow-lg backdrop-blur-sm ${
              isDark
                ? 'bg-slate-800/50 border-slate-700'
                : 'bg-white/80 border-gray-200'
            }`}>
              <CardHeader>
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                  <div>
                    <CardTitle className={`flex items-center gap-2 text-2xl ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      <Activity className="w-6 h-6 text-blue-600" />
                      User Activity Log
                    </CardTitle>
                    <CardDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>Comprehensive tracking of all user actions and system events</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className={`gap-2 ${isDark ? 'border-gray-700' : 'border-2'}`}>
                      <RefreshCw className="w-4 h-4" />
                      Refresh
                    </Button>
                    <Button variant="outline" className={`gap-2 ${isDark ? 'border-gray-700' : 'border-2'}`}>
                      <Download className="w-4 h-4" />
                      Export CSV
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className={`rounded-lg border overflow-hidden ${
                  isDark ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  <Table>
                    <TableHeader>
                      <TableRow className={isDark ? 'bg-gray-800/50' : 'bg-gray-50/50'}>
                        <TableHead className={isDark ? 'text-gray-300' : 'text-gray-900'}>User</TableHead>
                        <TableHead className={isDark ? 'text-gray-300' : 'text-gray-900'}>Action</TableHead>
                        <TableHead className={isDark ? 'text-gray-300' : 'text-gray-900'}>Description</TableHead>
                        <TableHead className={isDark ? 'text-gray-300' : 'text-gray-900'}>Severity</TableHead>
                        <TableHead className={isDark ? 'text-gray-300' : 'text-gray-900'}>Device & Location</TableHead>
                        <TableHead className={isDark ? 'text-gray-300' : 'text-gray-900'}>IP Address</TableHead>
                        <TableHead className={isDark ? 'text-gray-300' : 'text-gray-900'}>Timestamp</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {activityLogs.map((log) => (
                        <TableRow key={log.id} className={`hover:bg-slate-50/50 ${isDark ? 'hover:bg-gray-800/50' : 'hover:bg-gray-50/50'}`}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="w-8 h-8">
                                <AvatarImage src={log.userAvatar} />
                                <AvatarFallback>{log.userName.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <span className={`font-medium text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{log.userName}</span>
                            </div>
                          </TableCell>
                          <TableCell>{getActionBadge(log.actionType)}</TableCell>
                          <TableCell className={`text-sm max-w-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{log.description}</TableCell>
                          <TableCell>{getSeverityBadge(log.severity)}</TableCell>
                          <TableCell>
                            <div className="text-xs space-y-1">
                              <div className={isDark ? 'text-gray-400' : 'text-gray-600'}>{log.device}</div>
                              <div className={isDark ? 'text-gray-500' : 'text-gray-400'}>{log.location}</div>
                            </div>
                          </TableCell>
                          <TableCell className={`font-mono text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{log.ipAddress}</TableCell>
                          <TableCell className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{log.date}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* New Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className={`border-0 shadow-lg backdrop-blur-sm ${
                isDark
                  ? 'bg-slate-800/50 border-slate-700'
                  : 'bg-white/80 border-gray-200'
              }`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    <ShieldCheck className="w-5 h-5 text-green-600" />
                    Security Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className={`flex items-center justify-between p-4 rounded-lg ${
                      isDark ? 'bg-green-500/10' : 'bg-green-50'
                    }`}>
                      <div>
                        <div className="text-2xl font-bold text-green-600">{stats.securityScore}%</div>
                        <div className={`text-sm ${isDark ? 'text-green-400' : 'text-green-700'}`}>Overall Security Score</div>
                      </div>
                      <ShieldCheck className="w-12 h-12 text-green-400" />
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>2FA Enabled Users</span>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {users.filter(u => u.twoFactor).length} / {users.length}
                        </span>
                      </div>
                      <Progress value={(users.filter(u => u.twoFactor).length / users.length) * 100} className="h-2" />

                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Active Sessions</span>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{stats.activeSessions}</span>
                      </div>
                      <Progress value={(stats.activeSessions / users.length) * 100} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className={`border-0 shadow-lg backdrop-blur-sm ${
                isDark
                  ? 'bg-slate-800/50 border-slate-700'
                  : 'bg-white/80 border-gray-200'
              }`}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    <AlertCircle className="w-5 h-5 text-orange-600" />
                    Security Alerts
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {activityLogs
                      .filter(log => log.severity === 'high')
                      .slice(0, 3)
                      .map(log => (
                        <div key={log.id} className={`flex items-start gap-3 p-3 rounded-lg border ${
                          isDark
                            ? 'bg-red-500/10 border-red-500/20'
                            : 'bg-red-50 border-red-200'
                        }`}>
                          <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                          <div className="flex-1">
                            <p className={`text-sm font-medium ${isDark ? 'text-red-400' : 'text-red-800'}`}>{log.description}</p>
                            <p className={`text-xs mt-1 ${isDark ? 'text-red-300' : 'text-red-600'}`}>{log.userName} • {log.date}</p>
                          </div>
                        </div>
                      ))}

                    {activityLogs.filter(log => log.severity === 'high').length === 0 && (
                      <div className={`text-center py-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        <CheckCircle className="w-12 h-12 mx-auto text-green-400 mb-2" />
                        <p>No high severity alerts</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Enhanced Add/Edit User Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className={`max-w-4xl max-h-[90vh] overflow-y-auto ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
          }`}>
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                {editingUser ? (
                  <>
                    <Edit className="w-6 h-6 text-blue-600" />
                    Edit User
                  </>
                ) : (
                  <>
                    <UserPlus className="w-6 h-6 text-blue-600" />
                    Add New User
                  </>
                )}
              </DialogTitle>
              <DialogDescription>
                {editingUser ? 'Update user information and settings' : 'Create a new user account with detailed configuration'}
              </DialogDescription>
            </DialogHeader>

            <form className="space-y-6 mt-4">
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className={`grid w-full grid-cols-4 ${
                  isDark ? 'bg-gray-800 border border-gray-700' : 'bg-gray-100 border border-gray-200'
                } p-1 rounded-lg`}>
                  <TabsTrigger value="basic" className={`${
                    isDark
                      ? 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                      : 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                  }`}>Basic Info</TabsTrigger>
                  <TabsTrigger value="contact" className={`${
                    isDark
                      ? 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                      : 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                  }`}>Contact & Social</TabsTrigger>
                  <TabsTrigger value="security" className={`${
                    isDark
                      ? 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                      : 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                  }`}>Security</TabsTrigger>
                  <TabsTrigger value="advanced" className={`${
                    isDark
                      ? 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                      : 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                  }`}>Advanced</TabsTrigger>
                </TabsList>
                
                <TabsContent value="basic" className={`space-y-6 mt-6 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>
                  <div className="flex justify-center mb-6">
                    <div className="relative">
                      <Avatar className={`w-24 h-24 ring-4 shadow-lg ${
                        isDark ? 'ring-gray-600' : 'ring-blue-100'
                      }`}>
                        <AvatarImage src={editingUser?.avatar} />
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-2xl">
                          {editingUser?.name ? editingUser.name.split(' ').map(n => n[0]).join('') : 'UN'}
                        </AvatarFallback>
                      </Avatar>
                      <Button
                        type="button"
                        size="sm"
                        className="absolute bottom-0 right-0 rounded-full w-8 h-8 p-0 bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
                      >
                        <Upload className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 font-semibold">
                        <UserCheck className="w-4 h-4" />
                        Full Name <span className="text-red-500">*</span>
                      </div>
                      <Input
                        id="name"
                        name="name"
                        placeholder="John Doe"
                        defaultValue={editingUser?.name}
                        className={`${
                          isDark
                            ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                            : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                        } border-2 h-12`}
                        required
                      />
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 font-semibold">
                        <Users className="w-4 h-4" />
                        Username <span className="text-red-500">*</span>
                      </div>
                      <Input
                        id="username"
                        name="username"
                        placeholder="johndoe"
                        defaultValue={editingUser?.username}
                        className={`${
                          isDark
                            ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                            : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                        } border-2 h-12`}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 font-semibold">
                      <Mail className="w-4 h-4" />
                      Email Address <span className="text-red-500">*</span>
                    </div>
                    <Input
                      id="email"
                      type="email"
                      name="email"
                      placeholder="john.doe@company.com"
                      defaultValue={editingUser?.email}
                      className={`${
                        isDark
                          ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                          : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                      } border-2 h-12`}
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label htmlFor="role" className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Role</Label>
                      <Select name="role" defaultValue={editingUser?.role || 'Viewer'}>
                        <SelectTrigger className={`${
                          isDark
                            ? 'bg-gray-800 border-gray-600 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                            : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                        } border-2 h-12`}>
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                        <SelectContent className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}>
                          <SelectItem value="Super Admin" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>
                            <div className="flex items-center gap-2">
                              <Crown className="w-4 h-4" />
                              Super Admin
                            </div>
                          </SelectItem>
                          <SelectItem value="Admin" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>
                            <div className="flex items-center gap-2">
                              <UserCheck className="w-4 h-4" />
                              Admin
                            </div>
                          </SelectItem>
                          <SelectItem value="Editor" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>
                            <div className="flex items-center gap-2">
                              <Edit className="w-4 h-4" />
                              Editor
                            </div>
                          </SelectItem>
                          <SelectItem value="Contributor" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              Contributor
                            </div>
                          </SelectItem>
                          <SelectItem value="Viewer" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>
                            <div className="flex items-center gap-2">
                              <Eye className="w-4 h-4" />
                              Viewer
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-3">
                      <Label htmlFor="department" className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Department</Label>
                      <Select name="department" defaultValue={editingUser?.department || 'IT & Security'}>
                        <SelectTrigger className={`${
                          isDark
                            ? 'bg-gray-800 border-gray-600 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                            : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                        } border-2 h-12`}>
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}>
                          <SelectItem value="IT & Security" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>IT & Security</SelectItem>
                          <SelectItem value="Marketing" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Marketing</SelectItem>
                          <SelectItem value="Documentation" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Documentation</SelectItem>
                          <SelectItem value="Content" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Content</SelectItem>
                          <SelectItem value="Analytics" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Analytics</SelectItem>
                          <SelectItem value="Sales" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sales</SelectItem>
                          <SelectItem value="Support" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Support</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="status" className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Status</Label>
                      <Select name="status" defaultValue={editingUser?.status || 'Active'}>
                        <SelectTrigger className={`${
                          isDark
                            ? 'bg-gray-800 border-gray-600 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                            : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                        } border-2 h-12`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}>
                          <SelectItem value="Active" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Active</SelectItem>
                          <SelectItem value="Inactive" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Inactive</SelectItem>
                          <SelectItem value="Banned" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Banned</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <Label htmlFor="bio" className="font-semibold">Bio</Label>
                    <Textarea
                      id="bio"
                      name="bio"
                      placeholder="Tell us about yourself, your role, and expertise..."
                      defaultValue={editingUser?.bio}
                      className={`${
                        isDark
                          ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                          : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                      } resize-none border-2`}
                      rows={4}
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="contact" className={`space-y-6 mt-6 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 font-semibold">
                        <Phone className="w-4 h-4" />
                        Phone Number
                      </div>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        defaultValue={editingUser?.phone}
                        className={`${
                          isDark
                            ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                            : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                        } border-2 h-12`}
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2 font-semibold">
                        <MapPinHouse className="w-4 h-4" />
                        Location
                      </div>
                      <Input
                        id="location"
                        name="location"
                        placeholder="New York, USA"
                        defaultValue={editingUser?.location}
                        className={`${
                          isDark
                            ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                            : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                        } border-2 h-12`}
                      />
                    </div>
                  </div>

                  <div className={`border-t pt-6 mt-6 ${
                    isDark ? 'border-gray-700' : 'border-gray-200'
                  }`}>
                    <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                      <Globe className="w-5 h-5 text-blue-600" />
                      Social Media Links
                    </h3>

                    <div className="space-y-4">
                      <div className="space-y-3">
                        <div className="text-sm font-medium">Twitter</div>
                        <Input
                          id="twitter"
                          name="twitter"
                          placeholder="https://twitter.com/username"
                          defaultValue={editingUser?.social?.twitter}
                          className={`${
                            isDark
                              ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                              : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                          } border-2 h-12`}
                        />
                      </div>

                      <div className="space-y-3">
                        <div className="text-sm font-medium">LinkedIn</div>
                        <Input
                          id="linkedin"
                          name="linkedin"
                          placeholder="https://linkedin.com/in/username"
                          defaultValue={editingUser?.social?.linkedin}
                          className={`${
                            isDark
                              ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                              : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                          } border-2 h-12`}
                        />
                      </div>

                      <div className="space-y-3">
                        <div className="text-sm font-medium">Website</div>
                        <Input
                          id="website"
                          name="website"
                          placeholder="https://example.com"
                          defaultValue={editingUser?.social?.website}
                          className={`${
                            isDark
                              ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                              : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                          } border-2 h-12`}
                        />
                      </div>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="security" className={`space-y-6 mt-6 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>
                  <div className="space-y-4">
                    <Label htmlFor="password" className="flex items-center gap-2 font-semibold">
                      <Key className="w-4 h-4" />
                      Password {editingUser ? '(leave blank to keep current)' : <span className="text-red-500">*</span>}
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      name="password"
                      placeholder="••••••••"
                      className={`${
                        isDark ? 'bg-gray-800/50 border-gray-700 text-white' : 'bg-white/50 border-2'
                      } h-12`}
                      required={!editingUser}
                    />
                  </div>

                  <div className="space-y-4">
                    <div>Confirm Password</div>
                    <Input
                      id="confirmPassword"
                      type="password"
                      name="confirmPassword"
                      placeholder="••••••••"
                      className={`${
                        isDark ? 'bg-gray-800/50 border-gray-700 text-white' : 'bg-white/50 border-2'
                      } h-12`}
                    />
                  </div>

                  <div className={`border-2 rounded-xl p-6 ${
                    isDark ? 'bg-gradient-to-r from-blue-900/20 to-indigo-900/20 border-gray-700' : 'bg-gradient-to-r from-blue-50 to-indigo-50'
                  } space-y-4 mt-6`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="twoFactor" className="font-semibold text-lg">Two-Factor Authentication</Label>
                        <p className={`text-sm mt-1 ${
                          isDark ? 'text-gray-400' : 'text-slate-600'
                        }`}>Add an extra layer of security to user account</p>
                      </div>
                      <Switch
                        id="twoFactor"
                        name="twoFactor"
                        defaultChecked={editingUser?.twoFactor}
                         className={`${isDark ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`} 
                   
                      />
                    </div>
                  </div>

                  <div className={`border-2 rounded-xl p-6 ${
                    isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-slate-50/50'
                  } space-y-4`}>
                    <h4 className="font-semibold text-lg flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-blue-600" />
                      Security Settings
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium">Session Timeout</div>
                        <Select defaultValue="4h">
                          <SelectTrigger className={`w-32 ${
                            isDark ? 'bg-gray-800/50 border-gray-700 text-white' : 'bg-white/50 border-2'
                          }`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}>
                            <SelectItem value="1h" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>1 Hour</SelectItem>
                            <SelectItem value="4h" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>4 Hours</SelectItem>
                            <SelectItem value="8h" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>8 Hours</SelectItem>
                            <SelectItem value="24h" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>24 Hours</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium">Login Alerts</div>
                        <Switch id="loginAlerts" defaultChecked className={`${isDark ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`} />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium">Device Monitoring</div>
                        <Switch id="deviceMonitoring" defaultChecked className={`${isDark ? 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-slate-600 [&>span]:bg-white [&>span]:border-white' : 'data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 [&>span]:bg-white [&>span]:border-gray-300'}`} />
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="advanced" className={`space-y-6 mt-6 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>
                  <div className={`border-2 rounded-xl p-6 ${
                    isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-slate-50/50'
                  } space-y-4`}>
                    <h4 className="font-semibold text-lg flex items-center gap-2">
                      <Settings className="w-5 h-5 text-blue-600" />
                      Advanced Permissions
                    </h4>
                    <div className="space-y-3">
                      {[
                        'View Dashboard & Analytics',
                        'Manage User Accounts',
                        'Edit System Content',
                        'Publish & Schedule Content',
                        'Manage System Settings',
                        'Access API Endpoints',
                        'View Audit Logs',
                        'Manage Billing & Subscriptions'
                      ].map(permission => (
                        <div key={permission} className={`flex items-center gap-3 p-3 ${
                          isDark ? 'bg-gray-700 border-gray-600' : 'bg-white'
                        } rounded-lg border`}>
                          <Checkbox id={`perm-${permission}`} className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'} border-2`} />
                          <Label htmlFor={`perm-${permission}`} className="text-sm font-medium cursor-pointer flex-1">
                            {permission}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`border-2 rounded-xl p-6 ${
                    isDark ? 'bg-red-900/20 border-red-800' : 'bg-orange-50/50'
                  } space-y-4`}>
                    <h4 className={`font-semibold text-lg flex items-center gap-2 ${
                      isDark ? 'text-red-400' : 'text-orange-700'
                    }`}>
                      <AlertCircle className="w-5 h-5" />
                      Danger Zone
                    </h4>
                    <div className="space-y-3">
                      <Button variant="outline" className={`w-full justify-start ${
                        isDark
                          ? 'text-red-400 hover:text-red-300 hover:bg-red-900/50 border-red-800'
                          : 'text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200'
                      }`}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete User Account
                      </Button>
                      <Button variant="outline" className={`w-full justify-start ${
                        isDark
                          ? 'text-orange-400 hover:text-orange-300 hover:bg-orange-900/50 border-orange-800'
                          : 'text-orange-600 hover:text-orange-700 hover:bg-orange-50 border-orange-200'
                      }`}>
                        <Lock className="w-4 h-4 mr-2" />
                        Temporarily Suspend Account
                      </Button>
                      <Button variant="outline" className={`w-full justify-start ${
                        isDark
                          ? 'text-blue-400 hover:text-blue-300 hover:bg-blue-900/50 border-blue-800'
                          : 'text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200'
                      }`}>
                        <DownloadCloud className="w-4 h-4 mr-2" />
                        Export User Data
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              
              <div className="flex justify-end gap-3 pt-6 border-t">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsDialogOpen(false)}
                  className="border-2"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {editingUser ? 'Update User' : 'Create User'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Enhanced User Detail Dialog */}
        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <Eye className="w-6 h-6 text-blue-600" />
                User Details
              </DialogTitle>
            </DialogHeader>
            
            {viewingUser && (
              <div className="space-y-6 mt-4">
                <div className="flex items-start gap-6 pb-6 border-b">
                  <Avatar className="w-24 h-24 ring-4 ring-blue-100 shadow-lg">
                    <AvatarImage src={viewingUser.avatar} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-3xl">
                      {viewingUser.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="text-3xl font-bold text-slate-900">{viewingUser.name}</h3>
                    <p className="text-slate-600 text-lg">@{viewingUser.username}</p>
                    <div className="flex gap-3 mt-4">
                      {getRoleBadge(viewingUser.role)}
                      {getStatusBadge(viewingUser.status)}
                      {viewingUser.twoFactor && (
                        <Badge className="gap-1 bg-green-500/10 text-green-700 border-green-200" variant="outline">
                          <ShieldCheck className="w-4 h-4" />
                          2FA Enabled
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="activity">Activity</TabsTrigger>
                    <TabsTrigger value="devices">Devices</TabsTrigger>
                    <TabsTrigger value="security">Security</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-6 mt-6">
                    <div className="grid grid-cols-2 gap-6">
                      <Card className="border-2">
                        <CardContent className="pt-6">
                          <div className="flex items-center gap-3 text-slate-600 mb-3">
                            <MailCheck className="w-5 h-5" />
                            <span className="font-semibold">Contact Information</span>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <p className="text-sm text-slate-500">Email</p>
                              <p className="text-slate-900 font-medium">{viewingUser.email}</p>
                            </div>
                            {viewingUser.phone && (
                              <div>
                                <p className="text-sm text-slate-500">Phone</p>
                                <p className="text-slate-900 font-medium">{viewingUser.phone}</p>
                              </div>
                            )}
                            {viewingUser.location && (
                              <div>
                                <p className="text-sm text-slate-500">Location</p>
                                <p className="text-slate-900 font-medium">{viewingUser.location}</p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="border-2">
                        <CardContent className="pt-6">
                          <div className="flex items-center gap-3 text-slate-600 mb-3">
                            <Building2 className="w-5 h-5" />
                            <span className="font-semibold">Organization</span>
                          </div>
                          <div className="space-y-3">
                            <div>
                              <p className="text-sm text-slate-500">Department</p>
                              <p className="text-slate-900 font-medium">{viewingUser.department}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-500">Join Date</p>
                              <p className="text-slate-900 font-medium">
                                {viewingUser.joinDate ? new Date(viewingUser.joinDate).toLocaleDateString() : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {viewingUser.bio && (
                      <Card className="border-2">
                        <CardContent className="pt-6">
                          <div className="text-lg font-semibold text-slate-600 mb-3">About</div>
                          <p className="text-slate-900 leading-relaxed">{viewingUser.bio}</p>
                        </CardContent>
                      </Card>
                    )}

                    <Card className="border-2">
                      <CardContent className="pt-6">
                        <div className="text-lg font-semibold text-slate-600 mb-4">Performance Metrics</div>
                        <div className="grid grid-cols-3 gap-6">
                          <div className="text-center">
                            <div className="text-3xl font-bold text-blue-600">{viewingUser.loginCount}</div>
                            <div className="text-sm text-slate-600">Total Logins</div>
                          </div>
                          <div className="text-center">
                            <div className="text-3xl font-bold text-green-600">{viewingUser.lastLogin}</div>
                            <div className="text-sm text-slate-600">Last Login</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-slate-900">{viewingUser.lastActivity}</div>
                            <div className="text-sm text-slate-600">Last Activity</div>
                          </div>
                        </div>
                        <div className="mt-6">
                          <div className="flex justify-between text-sm mb-2">
                            <span className="font-medium">Performance Score</span>
                            <span className="font-semibold text-blue-600">{viewingUser.performance?.score}%</span>
                          </div>
                          <PerformanceIndicator 
                            score={viewingUser.performance?.score || 0} 
                            trend={viewingUser.performance?.trend || 'up'} 
                            change={viewingUser.performance?.change || 0} 
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="activity" className="space-y-4 mt-6">
                    <Card className="border-2">
                      <CardContent className="pt-6">
                        <div className="text-lg font-semibold text-slate-600 mb-4">Recent Activity</div>
                        <div className="space-y-4">
                          {activityLogs
                            .filter(log => log.userId === viewingUser.id)
                            .slice(0, 5)
                            .map(log => (
                              <div key={log.id} className="flex items-start gap-3 pb-3 border-b last:border-0">
                                <Avatar className="w-8 h-8">
                                  <AvatarImage src={log.userAvatar} />
                                  <AvatarFallback>{log.userName.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="text-sm font-medium">{log.description}</p>
                                    {getSeverityBadge(log.severity)}
                                  </div>
                                  <p className="text-xs text-slate-500">{log.date} • {log.ipAddress}</p>
                                </div>
                              </div>
                            ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="devices" className="space-y-4 mt-6">
                    <Card className="border-2">
                      <CardContent className="pt-6">
                        <div className="text-lg font-semibold text-slate-600 mb-4">Trusted Devices</div>
                        <div className="space-y-3">
                          {viewingUser.devices?.map((device, index) => (
                            <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                              <div className="p-2 bg-blue-100 rounded-lg">
                                {device.type.includes('Mac') || device.type.includes('iPhone') ? (
                                  <Smartphone className="w-5 h-5 text-blue-600" />
                                ) : device.type.includes('Windows') ? (
                                  <Laptop className="w-5 h-5 text-blue-600" />
                                ) : (
                                  <Monitor className="w-5 h-5 text-blue-600" />
                                )}
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-slate-900">{device.type}</p>
                                <p className="text-sm text-slate-500">{device.os} • Last used {device.lastUsed}</p>
                              </div>
                              <Badge variant="outline" className="bg-green-500/10 text-green-700 border-green-200">
                                Trusted
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="security" className="space-y-4 mt-6">
                    <Card className="border-2">
                      <CardContent className="pt-6">
                        <div className="text-lg font-semibold text-slate-600 mb-4">Security Overview</div>
                        <div className="space-y-4">
                          <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                            <span className="font-medium">Last Password Change</span>
                            <span className="text-slate-600">{viewingUser.security?.lastPasswordChange}</span>
                          </div>
                          <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                            <span className="font-medium">Failed Login Attempts</span>
                            <Badge variant={viewingUser.security?.failedAttempts === 0 ? "default" : "destructive"}>
                              {viewingUser.security?.failedAttempts}
                            </Badge>
                          </div>
                          <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                            <span className="font-medium">Trusted Devices</span>
                            <span className="text-slate-600">{viewingUser.security?.trustedDevices}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
                
                <div className="flex justify-end gap-3 pt-6 border-t">
                  <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)} className="border-2">
                    Close
                  </Button>
                  <Button 
                    onClick={() => {
                      setEditingUser(viewingUser);
                      setIsDetailDialogOpen(false);
                      setIsDialogOpen(true);
                    }}
                    className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg"
                  >
                    <Edit className="w-4 h-4" />
                    Edit User
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
