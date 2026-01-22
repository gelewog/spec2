"use client";
import { useState, useEffect, useMemo, useCallback } from 'react';
import { useTheme } from '@/lib/theme-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ImageIcon, Video, FileText, Upload, Search, Filter, Grid3X3,
  List, MoreVertical, Eye, Edit, Trash2, Download, Copy,
  RotateCw, FlipHorizontal, Crop, Maximize, Calendar, User,
  HardDrive, FileImage, FileVideo, File, X, CheckCircle,
  AlertCircle, Clock, Star, Heart, Share2, ExternalLink
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type MediaFile = {
  id: number;
  filename: string;
  originalName: string;
  url: string;
  thumbnailUrl: string;
  type: 'image' | 'video' | 'document';
  mimeType: string;
  size: number;
  dimensions?: {
    width: number;
    height: number;
  };
  uploadDate: string;
  uploadedBy: {
    id: number;
    name: string;
    avatar: string;
  };
  title?: string;
  altText?: string;
  caption?: string;
  description?: string;
  usage: {
    devices: number;
    articles: number;
    total: number;
  };
  tags?: string[];
};

type UploadProgress = {
  id: string;
  filename: string;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  error?: string;
};

export default function MediaLibrary() {
  const { isDark } = useTheme();
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([
    {
      id: 1,
      filename: "galaxy-s24-ultra-main.jpg",
      originalName: "galaxy-s24-ultra-main.jpg",
      url: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800",
      thumbnailUrl: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=300",
      type: 'image',
      mimeType: 'image/jpeg',
      size: 2457600,
      dimensions: { width: 1920, height: 1080 },
      uploadDate: "2025-11-01 14:32:15",
      uploadedBy: {
        id: 1,
        name: "John Anderson",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=John"
      },
      title: "Samsung Galaxy S24 Ultra Main Image",
      altText: "Samsung Galaxy S24 Ultra smartphone with titanium frame",
      caption: "The flagship Samsung Galaxy S24 Ultra with S Pen",
      description: "High-resolution image of the Samsung Galaxy S24 Ultra showcasing its premium titanium design and advanced camera system.",
      usage: { devices: 1, articles: 3, total: 4 },
      tags: ["samsung", "galaxy", "smartphone", "flagship"]
    },
    {
      id: 2,
      filename: "iphone-15-pro-review.mp4",
      originalName: "iphone-15-pro-review.mp4",
      url: "https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4",
      thumbnailUrl: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=300",
      type: 'video',
      mimeType: 'video/mp4',
      size: 10485760,
      dimensions: { width: 1920, height: 1080 },
      uploadDate: "2025-10-31 16:45:18",
      uploadedBy: {
        id: 2,
        name: "Sarah Mitchell",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah"
      },
      title: "iPhone 15 Pro Review Video",
      description: "Comprehensive review of the iPhone 15 Pro featuring camera tests, performance benchmarks, and design walkthrough.",
      usage: { devices: 1, articles: 2, total: 3 },
      tags: ["apple", "iphone", "review", "video"]
    },
    {
      id: 3,
      filename: "pixel-8-specs.pdf",
      originalName: "pixel-8-specs.pdf",
      url: "#",
      thumbnailUrl: "",
      type: 'document',
      mimeType: 'application/pdf',
      size: 524288,
      uploadDate: "2025-10-30 12:15:42",
      uploadedBy: {
        id: 3,
        name: "Michael Chen",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mike"
      },
      title: "Google Pixel 8 Technical Specifications",
      description: "Complete technical specifications document for the Google Pixel 8 smartphone.",
      usage: { devices: 1, articles: 1, total: 2 },
      tags: ["google", "pixel", "specs", "document"]
    },
    {
      id: 4,
      filename: "foldable-phones-comparison.jpg",
      originalName: "foldable-phones-comparison.jpg",
      url: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800",
      thumbnailUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300",
      type: 'image',
      mimeType: 'image/jpeg',
      size: 1843200,
      dimensions: { width: 1200, height: 800 },
      uploadDate: "2025-10-29 09:22:33",
      uploadedBy: {
        id: 1,
        name: "John Anderson",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=John"
      },
      title: "Foldable Phones Comparison Chart",
      altText: "Comparison of Samsung Galaxy Z Fold and Google Pixel Fold",
      description: "Visual comparison chart showing the differences between various foldable smartphone designs and features.",
      usage: { devices: 0, articles: 5, total: 5 },
      tags: ["foldable", "comparison", "chart", "samsung", "google"]
    }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFiles, setSelectedFiles] = useState<number[]>([]);
  const [viewingFile, setViewingFile] = useState<MediaFile | null>(null);
  const [editingFile, setEditingFile] = useState<MediaFile | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const [dragOver, setDragOver] = useState(false);

  // Calculate statistics
  const stats = useMemo(() => {
    const totalFiles = mediaFiles.length;
    const images = mediaFiles.filter(f => f.type === 'image').length;
    const videos = mediaFiles.filter(f => f.type === 'video').length;
    const documents = mediaFiles.filter(f => f.type === 'document').length;
    const totalSize = mediaFiles.reduce((sum, file) => sum + file.size, 0);

    return { totalFiles, images, videos, documents, totalSize };
  }, [mediaFiles]);

  // Filter and sort files
  const filteredFiles = useMemo(() => {
    const filtered = mediaFiles.filter(file => {
      const matchesSearch = file.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          file.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          file.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'all' || file.type === typeFilter;

      // Date filter (simplified)
      let matchesDate = true;
      if (dateFilter !== 'all') {
        const fileDate = new Date(file.uploadDate);
        const now = new Date();
        const daysDiff = Math.floor((now.getTime() - fileDate.getTime()) / (1000 * 3600 * 24));

        switch (dateFilter) {
          case 'today':
            matchesDate = daysDiff === 0;
            break;
          case 'week':
            matchesDate = daysDiff <= 7;
            break;
          case 'month':
            matchesDate = daysDiff <= 30;
            break;
          case '3months':
            matchesDate = daysDiff <= 90;
            break;
        }
      }

      const matchesUser = userFilter === 'all' || file.uploadedBy.id.toString() === userFilter;

      return matchesSearch && matchesType && matchesDate && matchesUser;
    });

    // Sort
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;

      switch (sortBy) {
        case 'name':
          aValue = a.filename.toLowerCase();
          bValue = b.filename.toLowerCase();
          break;
        case 'size':
          aValue = a.size;
          bValue = b.size;
          break;
        case 'date':
        default:
          aValue = new Date(a.uploadDate).getTime();
          bValue = new Date(b.uploadDate).getTime();
          break;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [mediaFiles, searchQuery, typeFilter, dateFilter, userFilter, sortBy, sortOrder]);

  const handleSelectFile = (fileId: number) => {
    setSelectedFiles(prev =>
      prev.includes(fileId)
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const handleSelectAll = () => {
    if (selectedFiles.length === filteredFiles.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(filteredFiles.map(f => f.id));
    }
  };

  const handleViewFile = (file: MediaFile) => {
    setViewingFile(file);
    setIsDetailDialogOpen(true);
  };

  const handleEditFile = (file: MediaFile) => {
    setEditingFile(file);
    setIsEditDialogOpen(true);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <FileImage className="w-8 h-8 text-blue-500" />;
      case 'video':
        return <FileVideo className="w-8 h-8 text-red-500" />;
      case 'document':
        return <File className="w-8 h-8 text-green-500" />;
      default:
        return <File className="w-8 h-8 text-gray-500" />;
    }
  };

  const getTypeBadge = (type: string) => {
    const config = {
      image: { color: 'bg-blue-500/10 text-blue-700 border-blue-200', icon: ImageIcon },
      video: { color: 'bg-red-500/10 text-red-700 border-red-200', icon: Video },
      document: { color: 'bg-green-500/10 text-green-700 border-green-200', icon: FileText }
    };

    const typeConfig = config[type as keyof typeof config] || config.document;
    const Icon = typeConfig.icon;

    return (
      <Badge className={`${typeConfig.color} border gap-1`} variant="outline">
        <Icon className="w-3 h-3" />
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Badge>
    );
  };

  // Drag and drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    handleFileUpload(files);
  }, []);

  const handleFileUpload = (files: File[]) => {
    const newUploads: UploadProgress[] = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      filename: file.name,
      progress: 0,
      status: 'uploading' as const
    }));

    setUploadProgress(prev => [...prev, ...newUploads]);

    // Simulate upload progress
    newUploads.forEach(upload => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 30;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setUploadProgress(prev =>
            prev.map(u =>
              u.id === upload.id
                ? { ...u, progress: 100, status: 'completed' as const }
                : u
            )
          );
        } else {
          setUploadProgress(prev =>
            prev.map(u =>
              u.id === upload.id ? { ...u, progress } : u
            )
          );
        }
      }, 200);
    });
  };

  const renderGridView = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
      {filteredFiles.map((file) => (
        <div
          key={file.id}
          className={`group relative rounded-lg border hover:shadow-lg transition-all duration-200 overflow-hidden backdrop-blur-sm ${
            isDark
              ? 'bg-gray-900 border-gray-800 hover:border-gray-700'
              : 'bg-white border-gray-200 hover:border-blue-300'
          }`}
        >
          {/* Selection Checkbox */}
          <div className="absolute top-2 left-2 z-10">
            <Checkbox
              checked={selectedFiles.includes(file.id)}
              onCheckedChange={() => handleSelectFile(file.id)}
              className={`backdrop-blur-sm border-2 ${
                isDark
                  ? 'bg-gray-900/90 border-gray-600'
                  : 'bg-white/90 border-gray-300'
              }`}
            />
          </div>

          {/* Media Preview */}
          <div className={`aspect-square flex items-center justify-center relative overflow-hidden ${
            isDark ? 'bg-gray-800' : 'bg-gray-100'
          }`}>
            {file.type === 'image' && file.thumbnailUrl ? (
              <img
                src={file.thumbnailUrl}
                alt={file.altText || file.filename}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
            ) : (
              <div className={`flex flex-col items-center justify-center ${
                isDark ? 'text-gray-500' : 'text-gray-400'
              }`}>
                {getTypeIcon(file.type)}
                <span className="text-xs mt-2 text-center px-2">{file.filename.split('.').pop()?.toUpperCase()}</span>
              </div>
            )}

            {/* Hover Overlay */}
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className={`backdrop-blur-sm ${
                    isDark ? 'bg-gray-900/90 hover:bg-gray-800' : 'bg-white/90 hover:bg-white'
                  }`}
                  onClick={() => handleViewFile(file)}
                >
                  <Eye className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className={`backdrop-blur-sm ${
                    isDark ? 'bg-gray-900/90 hover:bg-gray-800' : 'bg-white/90 hover:bg-white'
                  }`}
                  onClick={() => handleEditFile(file)}
                >
                  <Edit className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* File Info */}
          <div className="p-3">
            <h4 className={`font-medium text-sm truncate ${
              isDark ? 'text-white' : 'text-gray-900'
            }`} title={file.filename}>
              {file.filename}
            </h4>
            <div className="flex items-center justify-between mt-1">
              {getTypeBadge(file.type)}
              <span className={`text-xs ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>{formatFileSize(file.size)}</span>
            </div>
            <div className={`text-xs mt-1 ${
              isDark ? 'text-gray-500' : 'text-gray-400'
            }`}>
              {new Date(file.uploadDate).toLocaleDateString()}
            </div>
          </div>

          {/* Actions Menu */}
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="secondary"
                  size="sm"
                  className={`backdrop-blur-sm ${
                    isDark ? 'bg-gray-900/90 hover:bg-gray-800' : 'bg-white/90 hover:bg-white'
                  }`}
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={`w-48 ${
                isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
              }`}>
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleViewFile(file)} className={`gap-2 ${isDark ? 'hover:bg-gray-700 focus:bg-gray-700' : 'hover:bg-gray-100 focus:bg-gray-100'} transition-colors`}>
                  <Eye className="w-4 h-4" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleEditFile(file)} className={`gap-2 ${isDark ? 'hover:bg-gray-700 focus:bg-gray-700' : 'hover:bg-gray-100 focus:bg-gray-100'} transition-colors`}>
                  <Edit className="w-4 h-4" />
                  Edit Metadata
                </DropdownMenuItem>
                <DropdownMenuItem className={`gap-2 ${isDark ? 'hover:bg-gray-700 focus:bg-gray-700' : 'hover:bg-gray-100 focus:bg-gray-100'} transition-colors`}>
                  <Download className="w-4 h-4" />
                  Download
                </DropdownMenuItem>
                <DropdownMenuItem className={`gap-2 ${isDark ? 'hover:bg-gray-700 focus:bg-gray-700' : 'hover:bg-gray-100 focus:bg-gray-100'} transition-colors`}>
                  <Copy className="w-4 h-4" />
                  Copy URL
                </DropdownMenuItem>
                <DropdownMenuSeparator className={`${isDark ? 'border-gray-600' : 'border-gray-200'}`} />
                <DropdownMenuItem className={`gap-2 ${isDark ? 'hover:bg-red-900/50 focus:bg-red-900/50 text-red-400' : 'hover:bg-red-50 focus:bg-red-50 text-red-600'} transition-colors`}>
                  <Trash2 className="w-4 h-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      ))}
    </div>
  );

  const renderListView = () => (
    <div className="space-y-2">
      {filteredFiles.map((file) => (
        <div
          key={file.id}
          className={`flex items-center gap-4 p-4 rounded-lg border hover:shadow-sm transition-all duration-200 backdrop-blur-sm ${
            isDark
              ? 'bg-gray-900 border-gray-800 hover:border-gray-700'
              : 'bg-white border-gray-200 hover:border-blue-300'
          }`}
        >
          <Checkbox
            checked={selectedFiles.includes(file.id)}
            onCheckedChange={() => handleSelectFile(file.id)}
            className={isDark ? 'border-gray-600' : 'border-gray-300'}
          />

          <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
            isDark ? 'bg-gray-800' : 'bg-gray-100'
          }`}>
            {file.type === 'image' && file.thumbnailUrl ? (
              <img
                src={file.thumbnailUrl}
                alt={file.altText || file.filename}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              getTypeIcon(file.type)
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h4 className={`font-medium truncate ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>{file.filename}</h4>
            <div className="flex items-center gap-2 mt-1">
              {getTypeBadge(file.type)}
              <span className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>{formatFileSize(file.size)}</span>
              {file.dimensions && (
                <span className={`text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  {file.dimensions.width} × {file.dimensions.height}
                </span>
              )}
            </div>
          </div>

          <div className={`text-sm ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
            {new Date(file.uploadDate).toLocaleDateString()}
          </div>

          <div className={`text-sm ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
            {file.uploadedBy.name}
          </div>

          <div className={`text-sm ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}>
            Used in {file.usage.total} places
          </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={`w-48 ${
                isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
              }`}>
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleViewFile(file)} className={`gap-2 ${isDark ? 'hover:bg-gray-700 focus:bg-gray-700' : 'hover:bg-gray-100 focus:bg-gray-100'} transition-colors`}>
                  <Eye className="w-4 h-4" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleEditFile(file)} className={`gap-2 ${isDark ? 'hover:bg-gray-700 focus:bg-gray-700' : 'hover:bg-gray-100 focus:bg-gray-100'} transition-colors`}>
                  <Edit className="w-4 h-4" />
                  Edit Metadata
                </DropdownMenuItem>
                <DropdownMenuItem className={`gap-2 ${isDark ? 'hover:bg-gray-700 focus:bg-gray-700' : 'hover:bg-gray-100 focus:bg-gray-100'} transition-colors`}>
                  <Download className="w-4 h-4" />
                  Download
                </DropdownMenuItem>
                <DropdownMenuSeparator className={`${isDark ? 'border-gray-600' : 'border-gray-200'}`} />
                <DropdownMenuItem className={`gap-2 ${isDark ? 'hover:bg-red-900/50 focus:bg-red-900/50 text-red-400' : 'hover:bg-red-50 focus:bg-red-50 text-red-600'} transition-colors`}>
                  <Trash2 className="w-4 h-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
      ))}
    </div>
  );

  return (
    <div className={`min-h-screen relative overflow-hidden border-t p-6 ${
      isDark
        ? 'bg-slate-900 text-white border-slate-800'
        : 'bg-gradient-to-br from-white via-gray-50 to-gray-100 text-gray-900 border-gray-200'
    }`}>
      <div className="max-w-8xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-lg">
                <ImageIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Media Library
                </h1>
                <p className={`text-lg mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Manage and organize your media files</p>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2 border-2 shadow-sm">
              <Download className="w-4 h-4" />
              Bulk Download
            </Button>
            <Button
              className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg"
              onClick={() => setIsUploadDialogOpen(true)}
            >
              <Upload className="w-4 h-4" />
              Upload Media
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-100">Total Files</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.totalFiles}</h3>
                </div>
                <HardDrive className="w-8 h-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-emerald-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-100">Images</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.images}</h3>
                </div>
                <ImageIcon className="w-8 h-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-red-500 to-pink-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-100">Videos</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.videos}</h3>
                </div>
                <Video className="w-8 h-8 text-red-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-100">Documents</p>
                  <h3 className="text-3xl font-bold mt-2">{stats.documents}</h3>
                </div>
                <FileText className="w-8 h-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-500 to-red-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-100">Total Size</p>
                  <h3 className="text-lg font-bold mt-2">{formatFileSize(stats.totalSize)}</h3>
                </div>
                <HardDrive className="w-8 h-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className={`border-0 shadow-lg backdrop-blur-sm ${
          isDark
            ? 'bg-slate-800/50 border-slate-700'
            : 'bg-white/80 border-gray-200'
        }`}>
          <CardHeader>
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                  isDark ? 'text-gray-400' : 'text-slate-400'
                }`} />
                <Input
                  placeholder="Search media files by name, title, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`pl-10 border-2 h-12 text-lg ${
                    isDark ? 'bg-gray-800 border-gray-600' : 'bg-white/50'
                  }`}
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className={`w-[140px] border-2 h-12 ${
                    isDark ? 'bg-gray-800 border-gray-600' : 'bg-white/50'
                  }`}>
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}>
                    <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Types</SelectItem>
                    <SelectItem value="image" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Images</SelectItem>
                    <SelectItem value="video" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Videos</SelectItem>
                    <SelectItem value="document" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Documents</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger className={`w-[140px] border-2 h-12 ${
                    isDark ? 'bg-gray-800 border-gray-600' : 'bg-white/50'
                  }`}>
                    <Calendar className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Date" />
                  </SelectTrigger>
                  <SelectContent className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}>
                    <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Time</SelectItem>
                    <SelectItem value="today" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Today</SelectItem>
                    <SelectItem value="week" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>This Week</SelectItem>
                    <SelectItem value="month" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>This Month</SelectItem>
                    <SelectItem value="3months" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Last 3 Months</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={userFilter} onValueChange={setUserFilter}>
                  <SelectTrigger className={`w-[140px] border-2 h-12 ${
                    isDark ? 'bg-gray-800 border-gray-600' : 'bg-white/50'
                  }`}>
                    <User className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Uploaded by" />
                  </SelectTrigger>
                  <SelectContent className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}>
                    <SelectItem value="all" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>All Users</SelectItem>
                    <SelectItem value="1" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>John Anderson</SelectItem>
                    <SelectItem value="2" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Sarah Mitchell</SelectItem>
                    <SelectItem value="3" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Michael Chen</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={`${sortBy}-${sortOrder}`} onValueChange={(value) => {
                  const [sort, order] = value.split('-');
                  setSortBy(sort);
                  setSortOrder(order as 'asc' | 'desc');
                }}>
                  <SelectTrigger className={`w-[140px] border-2 h-12 ${
                    isDark ? 'bg-gray-800 border-gray-600' : 'bg-white/50'
                  }`}>
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent className={isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}>
                    <SelectItem value="date-desc" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Newest First</SelectItem>
                    <SelectItem value="date-asc" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Oldest First</SelectItem>
                    <SelectItem value="name-asc" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Name A-Z</SelectItem>
                    <SelectItem value="name-desc" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Name Z-A</SelectItem>
                    <SelectItem value="size-desc" className={`${isDark ? 'border-b border-white hover:bg-blue-500' : 'border-b border-black hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Largest First</SelectItem>
                    <SelectItem value="size-asc" className={`${isDark ? 'hover:bg-blue-500' : 'hover:bg-blue-400'} last:border-b-0 transition-all duration-300 cursor-pointer py-1 px-7`}>Smallest First</SelectItem>
                  </SelectContent>
                </Select>

                <div className={`flex border-2 rounded-lg overflow-hidden ${
                  isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                }`}>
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
                    <Grid3X3 className="w-4 h-4" />

                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => setViewMode('list')}
                    className={`rounded-none h-12 w-12 relative ${
                      viewMode === 'list'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                        : isDark
                          ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <List className="w-4 h-4" />

                  </Button>
                </div>
              </div>
            </div>

            {selectedFiles.length > 0 && (
              <div className={`flex items-center gap-2 mt-4 p-4 rounded-xl border backdrop-blur-sm ${
                isDark
                  ? 'bg-blue-500/10 border-blue-500/20'
                  : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200'
              }`}>
                <div className="p-2 bg-blue-600 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <span className={`font-semibold ${
                  isDark ? 'text-blue-300' : 'text-blue-900'
                }`}>
                  {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected
                </span>
                <div className="flex gap-2 ml-auto">
                  <Button size="sm" variant="outline" className="gap-1 border-2">
                    <Download className="w-3 h-3" />
                    Download
                  </Button>
                  <Button size="sm" variant="outline" className="gap-1 border-2">
                    <Trash2 className="w-3 h-3" />
                    Delete Selected
                  </Button>
                </div>
              </div>
            )}
          </CardHeader>

          <CardContent>
            {viewMode === 'grid' ? renderGridView() : renderListView()}

            {filteredFiles.length === 0 && (
              <div className="text-center py-12">
                <ImageIcon className={`w-16 h-16 mx-auto mb-3 ${
                  isDark ? 'text-gray-500' : 'text-slate-300'
                }`} />
                <p className={`font-medium text-lg ${
                  isDark ? 'text-gray-400' : 'text-slate-600'
                }`}>No media files found</p>
                <p className={`text-sm ${
                  isDark ? 'text-gray-500' : 'text-slate-500'
                }`}>Try adjusting your search or filters</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upload Dialog */}
        <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
          <DialogContent className={`max-w-2xl ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
          }`}>
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <Upload className="w-6 h-6 text-blue-600" />
                Upload Media Files
              </DialogTitle>
              <DialogDescription>
                Upload images, videos, and documents to your media library
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Drag & Drop Area */}
              <div
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                  dragOver
                    ? `border-blue-500 ${isDark ? 'bg-blue-500/10' : 'bg-blue-50'}`
                    : `border-gray-300 hover:border-gray-400 ${isDark ? 'border-gray-600' : ''}`
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <Upload className={`w-12 h-12 mx-auto mb-4 ${
                  isDark ? 'text-gray-500' : 'text-gray-400'
                }`} />
                <h3 className={`text-lg font-medium mb-2 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>
                  Drag & drop files here
                </h3>
                <p className={`mb-4 ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  or click to browse your files
                </p>
                <Button variant="outline" className="border-2">
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*,.pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      handleFileUpload(files);
                    }}
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    Browse Files
                  </label>
                </Button>
                <p className={`text-xs mt-2 ${
                  isDark ? 'text-gray-500' : 'text-gray-400'
                }`}>
                  Supports: Images, Videos, PDFs, Documents (max 50MB each)
                </p>
              </div>

              {/* Upload Progress */}
              {uploadProgress.length > 0 && (
                <div className="space-y-3">
                  <h4 className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Upload Progress</h4>
                  {uploadProgress.map((upload) => (
                    <div key={upload.id} className={`flex items-center gap-3 p-3 rounded-lg ${
                      isDark ? 'bg-gray-800' : 'bg-gray-50'
                    }`}>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-sm font-medium ${
                            isDark ? 'text-white' : 'text-gray-900'
                          }`}>{upload.filename}</span>
                          <span className={`text-sm ${
                            isDark ? 'text-gray-400' : 'text-gray-500'
                          }`}>{Math.round(upload.progress)}%</span>
                        </div>
                        <Progress value={upload.progress} className="h-2" />
                      </div>
                      {upload.status === 'completed' && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                      {upload.status === 'error' && (
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      )}
                      {upload.status === 'uploading' && (
                        <Clock className="w-5 h-5 text-blue-500" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Media Detail Dialog */}
        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className={`max-w-4xl max-h-[90vh] overflow-y-auto ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
          }`}>
            <DialogHeader>
              <DialogTitle className="text-2xl flex items-center gap-2">
                <Eye className="w-6 h-6 text-blue-600" />
                Media Details
              </DialogTitle>
            </DialogHeader>

            {viewingFile && (
              <div className="space-y-6 mt-4">
                {/* Media Preview */}
                <div className="flex justify-center">
                  {viewingFile.type === 'image' && viewingFile.url ? (
                    <img
                      src={viewingFile.url}
                      alt={viewingFile.altText || viewingFile.filename}
                      className="max-w-full max-h-96 object-contain rounded-lg shadow-lg"
                    />
                  ) : viewingFile.type === 'video' && viewingFile.url ? (
                    <video
                      src={viewingFile.url}
                      controls
                      className="max-w-full max-h-96 rounded-lg shadow-lg"
                    />
                  ) : (
                    <div className="w-96 h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                      {getTypeIcon(viewingFile.type)}
                    </div>
                  )}
                </div>

                {/* File Information */}
                <div className="grid grid-cols-2 gap-6">
                  <Card className={`border-2 ${
                    isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}>
                    <CardContent className="pt-6">
                      <div className={`flex items-center gap-3 mb-3 ${
                        isDark ? 'text-gray-400' : 'text-slate-600'
                      }`}>
                        <FileText className="w-5 h-5" />
                        <span className="font-semibold">File Information</span>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <p className={`text-sm ${
                            isDark ? 'text-gray-500' : 'text-slate-500'
                          }`}>Filename</p>
                          <p className={`font-medium ${
                            isDark ? 'text-white' : 'text-slate-900'
                          }`}>{viewingFile.filename}</p>
                        </div>
                        <div>
                          <p className={`text-sm ${
                            isDark ? 'text-gray-500' : 'text-slate-500'
                          }`}>Type</p>
                          <p className={`font-medium ${
                            isDark ? 'text-white' : 'text-slate-900'
                          }`}>{getTypeBadge(viewingFile.type)}</p>
                        </div>
                        <div>
                          <p className={`text-sm ${
                            isDark ? 'text-gray-500' : 'text-slate-500'
                          }`}>Size</p>
                          <p className={`font-medium ${
                            isDark ? 'text-white' : 'text-slate-900'
                          }`}>{formatFileSize(viewingFile.size)}</p>
                        </div>
                        {viewingFile.dimensions && (
                          <div>
                            <p className={`text-sm ${
                              isDark ? 'text-gray-500' : 'text-slate-500'
                            }`}>Dimensions</p>
                            <p className={`font-medium ${
                              isDark ? 'text-white' : 'text-slate-900'
                            }`}>
                              {viewingFile.dimensions.width} × {viewingFile.dimensions.height}
                            </p>
                          </div>
                        )}
                        <div>
                          <p className={`text-sm ${
                            isDark ? 'text-gray-500' : 'text-slate-500'
                          }`}>Upload Date</p>
                          <p className={`font-medium ${
                            isDark ? 'text-white' : 'text-slate-900'
                          }`}>
                            {new Date(viewingFile.uploadDate).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className={`border-2 ${
                    isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}>
                    <CardContent className="pt-6">
                      <div className={`flex items-center gap-3 mb-3 ${
                        isDark ? 'text-gray-400' : 'text-slate-600'
                      }`}>
                        <User className="w-5 h-5" />
                        <span className="font-semibold">Upload Information</span>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={viewingFile.uploadedBy.avatar} />
                            <AvatarFallback>{viewingFile.uploadedBy.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className={`font-medium ${
                              isDark ? 'text-white' : 'text-slate-900'
                            }`}>{viewingFile.uploadedBy.name}</p>
                            <p className={`text-sm ${
                              isDark ? 'text-gray-500' : 'text-slate-500'
                            }`}>Uploaded by</p>
                          </div>
                        </div>
                        <div>
                          <p className={`text-sm ${
                            isDark ? 'text-gray-500' : 'text-slate-500'
                          }`}>Usage</p>
                          <div className="flex gap-4 mt-1">
                            <span className={`text-sm ${
                              isDark ? 'text-white' : 'text-slate-900'
                            }`}>
                              {viewingFile.usage.devices} device{viewingFile.usage.devices !== 1 ? 's' : ''}
                            </span>
                            <span className={`text-sm ${
                              isDark ? 'text-white' : 'text-slate-900'
                            }`}>
                              {viewingFile.usage.articles} article{viewingFile.usage.articles !== 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Metadata */}
                {(viewingFile.title || viewingFile.altText || viewingFile.caption || viewingFile.description) && (
                  <Card className={`border-2 ${
                    isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}>
                    <CardContent className="pt-6">
                      <div className={`flex items-center gap-3 mb-3 ${
                        isDark ? 'text-gray-400' : 'text-slate-600'
                      }`}>
                        <Edit className="w-5 h-5" />
                        <span className="font-semibold">Metadata</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        {viewingFile.title && (
                          <div>
                            <p className={`text-sm ${
                              isDark ? 'text-gray-500' : 'text-slate-500'
                            }`}>Title</p>
                            <p className={`font-medium ${
                              isDark ? 'text-white' : 'text-slate-900'
                            }`}>{viewingFile.title}</p>
                          </div>
                        )}
                        {viewingFile.altText && (
                          <div>
                            <p className={`text-sm ${
                              isDark ? 'text-gray-500' : 'text-slate-500'
                            }`}>Alt Text</p>
                            <p className={`font-medium ${
                              isDark ? 'text-white' : 'text-slate-900'
                            }`}>{viewingFile.altText}</p>
                          </div>
                        )}
                        {viewingFile.caption && (
                          <div>
                            <p className={`text-sm ${
                              isDark ? 'text-gray-500' : 'text-slate-500'
                            }`}>Caption</p>
                            <p className={`font-medium ${
                              isDark ? 'text-white' : 'text-slate-900'
                            }`}>{viewingFile.caption}</p>
                          </div>
                        )}
                        {viewingFile.description && (
                          <div className="col-span-2">
                            <p className={`text-sm ${
                              isDark ? 'text-gray-500' : 'text-slate-500'
                            }`}>Description</p>
                            <p className={`leading-relaxed ${
                              isDark ? 'text-white' : 'text-slate-900'
                            }`}>{viewingFile.description}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="flex justify-end gap-3 pt-6 border-t">
                  <Button variant="outline" onClick={() => setIsDetailDialogOpen(false)} className="border-2">
                    Close
                  </Button>
                  <Button onClick={() => handleEditFile(viewingFile)} className="gap-2">
                    <Edit className="w-4 h-4" />
                    Edit Metadata
                  </Button>
                  <Button variant="outline" className="gap-2 border-2">
                    <Download className="w-4 h-4" />
                    Download
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Metadata Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className={`max-w-2xl ${
            isDark
              ? 'bg-slate-900 border-slate-700 text-white'
              : 'bg-white border-gray-200 text-gray-900'
          }`}>
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2">
                <Edit className="w-5 h-5 text-blue-600" />
                Edit Metadata
              </DialogTitle>
            </DialogHeader>

            {editingFile && (
              <form className="space-y-4 mt-4">
                <Tabs defaultValue="basic" className="w-full">
                  <TabsList className={`grid w-full grid-cols-3 ${
                    isDark ? 'bg-gray-800 border border-gray-700' : 'bg-gray-100 border border-gray-200'
                  } p-1 rounded-lg`}>
                    <TabsTrigger value="basic" className={`${
                      isDark
                        ? 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                        : 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                    }`}>Basic Info</TabsTrigger>
                    <TabsTrigger value="seo" className={`${
                      isDark
                        ? 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                        : 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                    }`}>SEO</TabsTrigger>
                    <TabsTrigger value="editor" className={`${
                      isDark
                        ? 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                        : 'data-[state=active]:bg-blue-600 data-[state=active]:text-white'
                    }`}>Image Editor</TabsTrigger>
                  </TabsList>

                  <TabsContent value="basic" className="space-y-4 mt-4">
                    <div className="space-y-3">
                      <div className={`text-sm font-medium ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>Title</div>
                      <Input
                        id="editTitle"
                        defaultValue={editingFile.title}
                        placeholder="Enter a title for this media file"
                        className={`border-2 ${
                          isDark ? 'bg-gray-800 border-gray-600' : 'bg-white/50'
                        }`}
                      />
                    </div>

                    <div className="space-y-3">
                      <div className={`text-sm font-medium ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>Caption</div>
                      <Input
                        id="editCaption"
                        defaultValue={editingFile.caption}
                        placeholder="Enter a caption"
                        className={`border-2 ${
                          isDark ? 'bg-gray-800 border-gray-600' : 'bg-white/50'
                        }`}
                      />
                    </div>

                    <div className="space-y-3">
                      <div className={`text-sm font-medium ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>Description</div>
                      <Textarea
                        id="editDescription"
                        defaultValue={editingFile.description}
                        placeholder="Enter a description"
                        className={`border-2 resize-none ${
                          isDark ? 'bg-gray-800 border-gray-600' : 'bg-white/50'
                        }`}
                        rows={4}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="seo" className="space-y-4 mt-4">
                    <div className="space-y-3">
                      <div className={`text-sm font-medium ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>Alt Text</div>
                      <Input
                        id="editAltText"
                        defaultValue={editingFile.altText}
                        placeholder="Describe the image for accessibility"
                        className={`border-2 ${
                          isDark ? 'bg-gray-800 border-gray-600' : 'bg-white/50'
                        }`}
                      />
                    </div>

                    <div className="space-y-3">
                      <div className={`text-sm font-medium ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>Tags</div>
                      <Input
                        id="editTags"
                        defaultValue={editingFile.tags?.join(', ')}
                        placeholder="Enter tags separated by commas"
                        className={`border-2 ${
                          isDark ? 'bg-gray-800 border-gray-600' : 'bg-white/50'
                        }`}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="editor" className="space-y-4 mt-4">
                    {editingFile.type === 'image' && (
                      <div className="space-y-4">
                        <div className={`text-center p-8 rounded-lg ${
                          isDark ? 'bg-gray-800' : 'bg-gray-50'
                        }`}>
                          <Crop className={`w-12 h-12 mx-auto mb-4 ${
                            isDark ? 'text-gray-500' : 'text-gray-400'
                          }`} />
                          <p className={`${
                            isDark ? 'text-gray-400' : 'text-gray-500'
                          }`}>Image editing tools would be implemented here</p>
                          <p className={`text-sm mt-2 ${
                            isDark ? 'text-gray-500' : 'text-gray-400'
                          }`}>Crop, rotate, flip, resize functionality</p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <Button variant="outline" className="gap-2 border-2">
                            <Crop className="w-4 h-4" />
                            Crop Image
                          </Button>
                          <Button variant="outline" className="gap-2 border-2">
                            <RotateCw className="w-4 h-4" />
                            Rotate
                          </Button>
                          <Button variant="outline" className="gap-2 border-2">
                            <FlipHorizontal className="w-4 h-4" />
                            Flip
                          </Button>
                          <Button variant="outline" className="gap-2 border-2">
                            <Maximize className="w-4 h-4" />
                            Resize
                          </Button>
                        </div>
                      </div>
                    )}

                    {editingFile.type !== 'image' && (
                      <div className={`text-center p-8 rounded-lg ${
                        isDark ? 'bg-gray-800' : 'bg-gray-50'
                      }`}>
                        <FileText className={`w-12 h-12 mx-auto mb-4 ${
                          isDark ? 'text-gray-500' : 'text-gray-400'
                        }`} />
                        <p className={`${
                          isDark ? 'text-gray-400' : 'text-gray-500'
                        }`}>Image editing is only available for image files</p>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>

                <div className="flex justify-between items-center pt-4 border-t">
                  <Button variant="outline" className="gap-2 border-2 text-red-600 hover:text-red-700 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                    Delete File
                  </Button>

                  <div className="flex gap-3">
                    <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)} className="border-2">
                      Cancel
                    </Button>
                    <Button type="submit" className="gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Save Changes
                    </Button>
                  </div>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
