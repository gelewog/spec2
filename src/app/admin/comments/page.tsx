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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  MessageSquare, User, Calendar, Filter, Search, MoreVertical,
  CheckCircle, XCircle, AlertTriangle, Trash2, Edit, Reply,
  Eye, Clock, MessageCircle, ThumbsUp, ThumbsDown,
  ChevronDown, RefreshCw, Download, Mail, Globe,
  Smartphone, Monitor, Tablet, Laptop, ExternalLink
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type Comment = {
  id: number;
  author: {
    name: string;
    email: string;
    avatar: string;
    ipAddress: string;
    userAgent: string;
  };
  content: string;
  contentType: 'device_review' | 'news_comment';
  postTitle: string;
  postId: number;
  date: string;
  status: 'pending' | 'approved' | 'spam' | 'trash';
  rating?: number;
  parentId?: number;
  replies?: Comment[];
  edited?: boolean;
  editDate?: string;
};

type CommentStats = {
  totalComments: number;
  pendingComments: number;
  approvedComments: number;
  spamComments: number;
  trashComments: number;
};

export default function CommentsManagement() {
  const { isDark } = useTheme();
  const [comments, setComments] = useState<Comment[]>([
    {
      id: 1,
      author: {
        name: "John Smith",
        email: "john.smith@email.com",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=John",
        ipAddress: "192.168.1.100",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
      },
      content: "This phone has excellent camera quality and battery life. The display is vibrant and the performance is smooth. Highly recommended for photography enthusiasts!",
      contentType: 'device_review',
      postTitle: "Samsung Galaxy S24 Ultra Review",
      postId: 1,
      date: "2025-11-01 14:32:15",
      status: 'pending',
      rating: 5
    },
    {
      id: 2,
      author: {
        name: "Sarah Johnson",
        email: "sarah.j@email.com",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
        ipAddress: "192.168.1.101",
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15"
      },
      content: "Great article about the latest smartphone trends. I particularly liked the comparison between different chipsets.",
      contentType: 'news_comment',
      postTitle: "2025 Smartphone Trends: What to Expect",
      postId: 2,
      date: "2025-11-01 12:15:42",
      status: 'approved'
    },
    {
      id: 3,
      author: {
        name: "Mike Chen",
        email: "mike.chen@email.com",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mike",
        ipAddress: "192.168.1.102",
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
      },
      content: "This seems like spam content. Please review and remove if necessary.",
      contentType: 'device_review',
      postTitle: "iPhone 15 Pro Max Review",
      postId: 3,
      date: "2025-11-01 10:22:33",
      status: 'spam'
    },
    {
      id: 4,
      author: {
        name: "Emma Davis",
        email: "emma.davis@email.com",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emma",
        ipAddress: "192.168.1.103",
        userAgent: "Mozilla/5.0 (Linux; Android 14; SM-G998B) AppleWebKit/537.36"
      },
      content: "The battery life on this device is disappointing. It barely lasts a day with moderate usage.",
      contentType: 'device_review',
      postTitle: "Google Pixel 8 Pro Review",
      postId: 4,
      date: "2025-10-31 16:45:18",
      status: 'approved',
      rating: 2
    },
    {
      id: 5,
      author: {
        name: "David Wilson",
        email: "david.wilson@email.com",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David",
        ipAddress: "192.168.1.104",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/115.0"
      },
      content: "Interesting perspective on foldable phones. The technology has come a long way since the first Galaxy Fold.",
      contentType: 'news_comment',
      postTitle: "The Future of Foldable Smartphones",
      postId: 5,
      date: "2025-10-31 14:30:55",
      status: 'pending'
    }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [contentTypeFilter, setContentTypeFilter] = useState('all');
  const [dateRangeFilter, setDateRangeFilter] = useState('all');
  const [selectedComments, setSelectedComments] = useState<number[]>([]);
  const [viewingComment, setViewingComment] = useState<Comment | null>(null);
  const [editingComment, setEditingComment] = useState<Comment | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false);

  // Calculate statistics
  const stats: CommentStats = useMemo(() => {
    const totalComments = comments.length;
    const pendingComments = comments.filter(c => c.status === 'pending').length;
    const approvedComments = comments.filter(c => c.status === 'approved').length;
    const spamComments = comments.filter(c => c.status === 'spam').length;
    const trashComments = comments.filter(c => c.status === 'trash').length;

    return {
      totalComments,
      pendingComments,
      approvedComments,
      spamComments,
      trashComments
    };
  }, [comments]);

  // Filter comments
  const filteredComments = useMemo(() => {
    return comments.filter(comment => {
      const matchesSearch = comment.author.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          comment.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          comment.postTitle.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || comment.status === statusFilter;
      const matchesContentType = contentTypeFilter === 'all' || comment.contentType === contentTypeFilter;

      // Date range filter (simplified)
      let matchesDateRange = true;
      if (dateRangeFilter !== 'all') {
        const commentDate = new Date(comment.date);
        const now = new Date();
        const daysDiff = Math.floor((now.getTime() - commentDate.getTime()) / (1000 * 3600 * 24));

        switch (dateRangeFilter) {
          case 'today':
            matchesDateRange = daysDiff === 0;
            break;
          case 'week':
            matchesDateRange = daysDiff <= 7;
            break;
          case 'month':
            matchesDateRange = daysDiff <= 30;
            break;
        }
      }

      return matchesSearch && matchesStatus && matchesContentType && matchesDateRange;
    });
  }, [comments, searchQuery, statusFilter, contentTypeFilter, dateRangeFilter]);

  const handleSelectComment = (commentId: number) => {
    setSelectedComments(prev =>
      prev.includes(commentId)
        ? prev.filter(id => id !== commentId)
        : [...prev, commentId]
    );
  };

  const handleSelectAll = () => {
    if (selectedComments.length === filteredComments.length) {
      setSelectedComments([]);
    } else {
      setSelectedComments(filteredComments.map(c => c.id));
    }
  };

  const updateCommentStatus = (commentId: number, newStatus: Comment['status']) => {
    setComments(prev => prev.map(comment =>
      comment.id === commentId ? { ...comment, status: newStatus } : comment
    ));
  };

  const bulkUpdateStatus = (newStatus: Comment['status']) => {
    setComments(prev => prev.map(comment =>
      selectedComments.includes(comment.id) ? { ...comment, status: newStatus } : comment
    ));
    setSelectedComments([]);
  };

  const handleViewComment = (comment: Comment) => {
    setViewingComment(comment);
    setIsDetailDialogOpen(true);
  };

  const handleEditComment = (comment: Comment) => {
    setEditingComment(comment);
    setIsEditDialogOpen(true);
  };

  const handleReplyComment = (comment: Comment) => {
    setViewingComment(comment);
    setIsReplyDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { variant: "secondary" as const, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-500/10" },
      approved: { variant: "default" as const, icon: CheckCircle, color: "text-green-600", bg: "bg-green-500/10" },
      spam: { variant: "destructive" as const, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-500/10" },
      trash: { variant: "outline" as const, icon: Trash2, color: "text-gray-600", bg: "bg-gray-500/10" }
    };

    const statusConfig = config[status as keyof typeof config] || config.pending;
    const Icon = statusConfig.icon;

    return (
      <Badge variant={statusConfig.variant} className={`gap-1 ${statusConfig.bg} border-0`}>
        <Icon className="w-3 h-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getContentTypeBadge = (contentType: string) => {
    const config = {
      device_review: { color: 'bg-blue-500/10 text-blue-700 border-blue-200', icon: Smartphone },
      news_comment: { color: 'bg-green-500/10 text-green-700 border-green-200', icon: MessageSquare }
    };

    const typeConfig = config[contentType as keyof typeof config] || config.device_review;
    const Icon = typeConfig.icon;

    return (
      <Badge className={`${typeConfig.color} border gap-1`} variant="outline">
        <Icon className="w-3 h-3" />
        {contentType === 'device_review' ? 'Device Review' : 'News Comment'}
      </Badge>
    );
  };

  const renderStars = (rating?: number) => {
    if (!rating) return null;
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <div
            key={star}
            className={`w-4 h-4 ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
          >
            ★
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gradient-to-br from-white via-gray-50 to-gray-100'} p-6`}>
      <div className="max-w-8xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                <MessageSquare className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Comments Management
                </h1>
                <p className={`text-lg mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Moderate and manage user comments and reviews</p>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2 border-2 shadow-sm">
              <Download className="w-4 h-4" />
              Export Comments
            </Button>
            <Button variant="outline" className="gap-2 border-2 shadow-sm">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-100">Total Comments</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.totalComments}</h3>
                </div>
                <MessageSquare className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-yellow-500 to-orange-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-yellow-100">Pending</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.pendingComments}</h3>
                </div>
                <Clock className="w-8 h-8 text-yellow-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-100">Approved</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.approvedComments}</h3>
                </div>
                <CheckCircle className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-red-500 to-pink-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-100">Spam</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.spamComments}</h3>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-gray-500 to-slate-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-100">Trash</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.trashComments}</h3>
                </div>
                <Trash2 className="w-8 h-8 text-gray-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className={`border-0 shadow-lg backdrop-blur-sm ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white/80 border-gray-200'}`}>
          <CardHeader>
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search comments by author, content, or post title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`pl-10 h-12 text-lg ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white/50 border-gray-200 text-gray-900'}`}
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className={`w-[140px] h-12 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white/50 border-gray-200 text-gray-900'}`}>
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Status</SelectItem>
                    <SelectItem value="pending" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Pending</SelectItem>
                    <SelectItem value="approved" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Approved</SelectItem>
                    <SelectItem value="spam" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Spam</SelectItem>
                    <SelectItem value="trash" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Trash</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={contentTypeFilter} onValueChange={setContentTypeFilter}>
                  <SelectTrigger className={`w-[160px] h-12 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white/50 border-gray-200 text-gray-900'}`}>
                    <MessageSquare className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Content Type" />
                  </SelectTrigger>
                  <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Types</SelectItem>
                    <SelectItem value="device_review" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Device Reviews</SelectItem>
                    <SelectItem value="news_comment" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>News Comments</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={dateRangeFilter} onValueChange={setDateRangeFilter}>
                  <SelectTrigger className={`w-[140px] h-12 ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white/50 border-gray-200 text-gray-900'}`}>
                    <Calendar className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Date Range" />
                  </SelectTrigger>
                  <SelectContent className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Time</SelectItem>
                    <SelectItem value="today" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Today</SelectItem>
                    <SelectItem value="week" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>This Week</SelectItem>
                    <SelectItem value="month" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>This Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {selectedComments.length > 0 && (
              <div className={`flex items-center gap-2 mt-4 p-4 rounded-xl border ${isDark ? 'bg-gray-800 border-gray-600' : 'bg-blue-100 border-blue-300'}`}>
                <div className="p-2 bg-blue-600 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <span className={`font-semibold ${isDark ? 'text-gray-100' : 'text-blue-900'}`}>
                  {selectedComments.length} comment{selectedComments.length > 1 ? 's' : ''} selected
                </span>
                <div className="flex gap-2 ml-auto">
                  <Button size="sm" variant="outline" className={`gap-1 border-2 ${isDark ? 'border-green-600 text-green-400 bg-gray-600 hover:bg-green-900/20 hover:border-green-500' : 'border-green-600 text-green-700 hover:bg-green-50 hover:border-green-500'}`} onClick={() => bulkUpdateStatus('approved')}>
                    <CheckCircle className="w-3 h-3" />
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" className={`gap-1 border-2 ${isDark ? 'bg-gray-600 border-yellow-600 text-yellow-400 hover:bg-yellow-900/20 hover:border-yellow-500' : 'border-yellow-600 text-yellow-700 hover:bg-yellow-50 hover:border-yellow-500'}`} onClick={() => bulkUpdateStatus('pending')}>
                    <Clock className="w-3 h-3" />
                    Unapprove
                  </Button>
                  <Button size="sm" variant="outline" className={`gap-1 border-2 ${isDark ? 'bg-gray-600 border-orange-600 text-orange-400 hover:bg-orange-900/20 hover:border-orange-500' : 'border-orange-600 text-orange-700 hover:bg-orange-50 hover:border-orange-500'}`} onClick={() => bulkUpdateStatus('spam')}>
                    <AlertTriangle className="w-3 h-3" />
                    Mark Spam
                  </Button>
                  <Button size="sm" variant="destructive" className={`gap-1 ${isDark ? 'bg-red-900 hover:bg-red-800 border-red-800' : 'bg-red-600 hover:bg-red-700'}`} onClick={() => bulkUpdateStatus('trash')}>
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </Button>
                </div>
              </div>
            )}
          </CardHeader>

          <CardContent>
            <div className={`rounded-lg border overflow-hidden ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <Table>
                <TableHeader>
                  <TableRow className={`${isDark ? 'bg-gray-800/50' : 'bg-gray-50/50'}`}>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedComments.length === filteredComments.length && filteredComments.length > 0}
                        onCheckedChange={handleSelectAll}
                        className={`${isDark ? 'border-gray-300 bg-gray-600 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'}`}
                      />
                    </TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Comment Preview</TableHead>
                    <TableHead>On</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredComments.map((comment) => (
                    <TableRow key={comment.id} className={`group ${isDark ? 'hover:bg-gray-800/50' : 'hover:bg-gray-50/50'}`}>
                      <TableCell>
                        <Checkbox
                          checked={selectedComments.includes(comment.id)}
                          onCheckedChange={() => handleSelectComment(comment.id)}
                          className={`${isDark ? 'border-gray-600 bg-gray-700 data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600' : 'border-gray-300'}`}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className={`w-8 h-8 ring-2 ${isDark ? 'ring-gray-700' : 'ring-gray-100'}`}>
                            <AvatarImage src={comment.author.avatar} />
                            <AvatarFallback>{comment.author.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{comment.author.name}</div>
                            <div className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{comment.author.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <p className={`text-sm truncate ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{comment.content}</p>
                          {comment.rating && (
                            <div className="flex items-center gap-1 mt-1">
                              {renderStars(comment.rating)}
                              <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>({comment.rating}/5)</span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className={`text-sm font-medium truncate max-w-xs ${isDark ? 'text-white' : 'text-gray-900'}`}>{comment.postTitle}</p>
                          {getContentTypeBadge(comment.contentType)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                          {new Date(comment.date).toLocaleDateString()}
                        </div>
                        <div className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                          {new Date(comment.date).toLocaleTimeString()}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(comment.status)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className={`w-48 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleViewComment(comment)} className="gap-2">
                              <Eye className="w-4 h-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleReplyComment(comment)} className="gap-2">
                              <Reply className="w-4 h-4" />
                              Reply
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEditComment(comment)} className="gap-2">
                              <Edit className="w-4 h-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {comment.status !== 'approved' && (
                              <DropdownMenuItem onClick={() => updateCommentStatus(comment.id, 'approved')} className="gap-2">
                                <CheckCircle className="w-4 h-4" />
                                Approve
                              </DropdownMenuItem>
                            )}
                            {comment.status !== 'pending' && (
                              <DropdownMenuItem onClick={() => updateCommentStatus(comment.id, 'pending')} className="gap-2">
                                <Clock className="w-4 h-4" />
                                Unapprove
                              </DropdownMenuItem>
                            )}
                            {comment.status !== 'spam' && (
                              <DropdownMenuItem onClick={() => updateCommentStatus(comment.id, 'spam')} className="gap-2">
                                <AlertTriangle className="w-4 h-4" />
                                Mark as Spam
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => updateCommentStatus(comment.id, 'trash')} className="gap-2 text-red-600">
                              <Trash2 className="w-4 h-4" />
                              Move to Trash
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {filteredComments.length === 0 && (
              <div className="text-center py-12">
                <MessageSquare className={`w-16 h-16 mx-auto mb-3 ${isDark ? 'text-gray-600' : 'text-slate-300'}`} />
                <p className={`font-medium text-lg ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>No comments found</p>
                <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-slate-500'}`}>Try adjusting your search or filters</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Comment Detail Dialog */}
        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className={`max-w-4xl max-h-[90vh] overflow-y-auto ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}>
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <Eye className="w-6 h-6 text-blue-600" />
                Comment Details
              </DialogTitle>
            </DialogHeader>

            {viewingComment && (
              <div className="space-y-6 mt-4">
                <div className="flex items-start gap-6 pb-6 border-b">
                  <Avatar className="w-16 h-16 ring-4 ring-blue-100 shadow-lg">
                    <AvatarImage src={viewingComment.author.avatar} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xl">
                      {viewingComment.author.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{viewingComment.author.name}</h3>
                      {getStatusBadge(viewingComment.status)}
                    </div>
                    <p className={`mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{viewingComment.author.email}</p>
                    <div className={`flex items-center gap-4 text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      <span>On: {viewingComment.postTitle}</span>
                      <span>{new Date(viewingComment.date).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className={`font-semibold text-lg mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>Comment Content</h4>
                    <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                      <p className={`leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-900'}`}>{viewingComment.content}</p>
                      {viewingComment.rating && (
                        <div className="flex items-center gap-2 mt-3">
                          <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Rating:</span>
                          {renderStars(viewingComment.rating)}
                          <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>({viewingComment.rating}/5)</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <Card className={`border-2 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                      <CardContent className="pt-6">
                        <div className={`flex items-center gap-3 mb-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          <User className="w-5 h-5" />
                          <span className="font-semibold">Author Information</span>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Name</p>
                            <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{viewingComment.author.name}</p>
                          </div>
                          <div>
                            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Email</p>
                            <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{viewingComment.author.email}</p>
                          </div>
                          <div>
                            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>IP Address</p>
                            <p className={`font-mono text-sm ${isDark ? 'text-gray-300' : 'text-gray-900'}`}>{viewingComment.author.ipAddress}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className={`border-2 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                      <CardContent className="pt-6">
                        <div className={`flex items-center gap-3 mb-3 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          <Globe className="w-5 h-5" />
                          <span className="font-semibold">Technical Details</span>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>User Agent</p>
                            <p className={`font-mono text-xs break-all ${isDark ? 'text-gray-300' : 'text-gray-900'}`}>{viewingComment.author.userAgent}</p>
                          </div>
                          <div>
                            <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Content Type</p>
                            <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{getContentTypeBadge(viewingComment.contentType)}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t">
                  <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)} className="border-2">
                    Close
                  </Button>
                  <Button onClick={() => handleReplyComment(viewingComment)} className="gap-2">
                    <Reply className="w-4 h-4" />
                    Reply
                  </Button>
                  <Button onClick={() => handleEditComment(viewingComment)} className="gap-2">
                    <Edit className="w-4 h-4" />
                    Edit
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Comment Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className={`max-w-2xl ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}>
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2">
                <Edit className="w-5 h-5 text-blue-600" />
                Edit Comment
              </DialogTitle>
            </DialogHeader>

            {editingComment && (
              <form className="space-y-4 mt-4">
                <div className="space-y-3">
                  <Label htmlFor="editContent" className={isDark ? 'text-white' : 'text-gray-900'}>Comment Content</Label>
                  <Textarea
                    id="editContent"
                    defaultValue={editingComment.content}
                    className={`resize-none ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white/50 border-gray-200 text-gray-900'}`}
                    rows={6}
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)} className="border-2">
                    Cancel
                  </Button>
                  <Button type="submit" className="gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Save Changes
                  </Button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* Reply Dialog */}
        <Dialog open={isReplyDialogOpen} onOpenChange={setIsReplyDialogOpen}>
          <DialogContent className={`max-w-2xl ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'}`}>
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2">
                <Reply className="w-5 h-5 text-blue-600" />
                Reply to Comment
              </DialogTitle>
            </DialogHeader>

            {viewingComment && (
              <div className="space-y-4 mt-4">
                <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{viewingComment.author.name}</span>
                    <span className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>said:</span>
                  </div>
                  <p className={`italic ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>"{viewingComment.content}"</p>
                </div>

                <form className="space-y-4">
                  <div className="space-y-3">
                    <Label htmlFor="replyContent" className={isDark ? 'text-white' : 'text-gray-900'}>Your Reply</Label>
                    <Textarea
                      id="replyContent"
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Write your reply here..."
                      className={`resize-none ${isDark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white/50 border-gray-200 text-gray-900'}`}
                      rows={4}
                      required
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button type="button" variant="outline" onClick={() => setIsReplyDialogOpen(false)} className="border-2">
                      Cancel
                    </Button>
                    <Button type="submit" className="gap-2">
                      <MessageCircle className="w-4 h-4" />
                      Send Reply
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
