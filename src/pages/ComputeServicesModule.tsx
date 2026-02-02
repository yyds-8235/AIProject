import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/contexts/authContext';
import {
    Server, Menu, Moon, Sun, LogOut, BarChart2, Cpu, Database, Zap,
    Activity, Layers, DollarSign, Clock, Shield, Trash2, Plus, Box,
    AlertTriangle, CheckCircle, Search, RefreshCw, Eye, X, UserPlus,
    ChevronLeft, ChevronRight
} from 'lucide-react';
import '@/style/Layout.css';
import '@/style/ComputeServicesModule.css';

// 镜像列表数据接口
interface ImageItem {
    id: number;
    name: string;
    tag: string;
    size: string;
    created: string;
    status: string;
    targetStatus?: string;
    vulnerabilities: number;
    expiryDays: number;
    expiryHours: number;
    timerActive: boolean;
}

export default function ComputeServicesModule() {
    const { theme, toggleTheme } = useTheme();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const displayRole = user?.role === 'admin' ? '系统管理员' : '普通用户';
    const displayName = user?.account || '未登录';

    // State for images
    const [images, setImages] = useState<ImageItem[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    // Pagination logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentImages = images.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(images.length / itemsPerPage);

    const handlePageChange = (pageNumber: number) => {
        setCurrentPage(pageNumber);
    };

    useEffect(() => {
        if (currentPage > totalPages && totalPages > 0) {
            setCurrentPage(totalPages);
        }
    }, [totalPages, currentPage]);

    // 获取镜像列表
    const fetchImages = async () => {
        try {
            const res = await fetch('/api/images/list');
            const data = await res.json();
            if (data.code === 200) {
                setImages(data.data);
            }
        } catch (e) {
            console.error("Failed to fetch image list", e);
        }
    };

    useEffect(() => {
        fetchImages();
    }, []);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newImage, setNewImage] = useState({
        name: '',
        tag: 'v1.0',
        size: '0MB',
        description: '',
        baseImage: 'ubuntu:22.04',
        sourceType: 'git',
        sourceUrl: '',
        buildArgs: '',
        autoScan: true,
        fileName: '',
        fileSize: ''
    });
    const [isCreating, setIsCreating] = useState(false);

    // State for user creation
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [newAccount, setNewAccount] = useState({
        username: '',
        password: '',
        totalCpu: '',
        totalMemory: '',
        totalHdd: ''
    });
    const [userList, setUserList] = useState<any[]>([]);
    const [currentUserPage, setCurrentUserPage] = useState(1);
    const userItemsPerPage = 5;

    const indexOfLastUser = currentUserPage * userItemsPerPage;
    const indexOfFirstUser = indexOfLastUser - userItemsPerPage;
    const currentUsers = userList.slice(indexOfFirstUser, indexOfLastUser);
    const totalUserPages = Math.ceil(userList.length / userItemsPerPage);

    const handleUserPageChange = (page: number) => {
        setCurrentUserPage(page);
    };

    useEffect(() => {
        if (currentUserPage > totalUserPages && totalUserPages > 0) {
            setCurrentUserPage(totalUserPages);
        }
    }, [totalUserPages, currentUserPage]);

    useEffect(() => {
        const fetchUserList = async () => {
            try {
                const res = await fetch('/api/user/list');
                const data = await res.json();
                if (data.code === 200) {
                    setUserList(data.data);
                }
            } catch (e) {
                console.error("Failed to fetch user list", e);
            }
        };
        fetchUserList();
    }, []);

    const refreshUserList = async () => {
        try {
            const res = await fetch('/api/user/list');
            const data = await res.json();
            if (data.code === 200) {
                setUserList(data.data);
            }
        } catch (e) {
            console.error("Failed to fetch user list", e);
        }
    };
    const [isRegistering, setIsRegistering] = useState(false);

    const handleCreateUser = async () => {
        if (!newAccount.username || !newAccount.password) return;
        setIsRegistering(true);
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newAccount)
            });
            if (response.ok) {
                // toas is not imported, using alert or a sophisticated mechanism if available.
                // The prompt didn't specify importing toast but the other files use 'sonner'.
                // I will assume I can't easily add the import without checking if it's there.
                // Actually, I can check imports. 'sonner' isn't imported in ComputeServicesModule.
                // I'll stick to alert for now or just console.
                alert('账号创建成功');
                setIsUserModalOpen(false);
                alert('账号创建成功');
                setIsUserModalOpen(false);
                setNewAccount({ username: '', password: '', totalCpu: '', totalMemory: '', totalHdd: '' });
                refreshUserList();
            } else {
                const data = await response.json().catch(() => ({}));
                alert(`创建失败: ${data.message || '未知错误'}`);
            }
        } catch (e) {
            console.error(e);
            alert('网络错误');
        } finally {
            setIsRegistering(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'safe': return <span className="computeservices-status-badge status-safe flex items-center"><CheckCircle className="w-3 h-3 mr-1" />安全</span>;
            case 'risk': return <span className="computeservices-status-badge status-risk flex items-center"><AlertTriangle className="w-3 h-3 mr-1" />高风险</span>;
            case 'warning': return <span className="computeservices-status-badge status-warning flex items-center"><Activity className="w-3 h-3 mr-1" />低风险</span>;
            case 'unscanned': return <span className="text-gray-400 flex items-center text-sm"><Shield className="w-3 h-3 mr-1" />未扫描</span>;
            case 'scanning': return <span className="text-blue-500 flex items-center text-sm"><RefreshCw className="w-3 h-3 mr-1 animate-spin" />扫描中...</span>;
            case 'resolving': return <span className="text-amber-500 flex items-center text-sm"><RefreshCw className="w-3 h-3 mr-1 animate-spin" />处理中...</span>;
            default: return null;
        }
    };

    const handleDeleteImage = async (id: number) => {
        if (window.confirm('确定要删除删除该镜像吗？')) {
            try {
                const res = await fetch(`/api/images/delete?id=${id}`, { method: 'POST' });
                const data = await res.json();
                if (data.code === 200) {
                    fetchImages();
                } else {
                    alert(data.message || '删除失败');
                }
            } catch (e) {
                console.error(e);
                alert('网络错误');
            }
        }
    };

    const handleScan = async (id: number) => {
        // 乐观更新
        setImages(images.map(img => img.id === id ? { ...img, status: 'scanning' } : img));

        try {
            const res = await fetch(`/api/images/scan`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            const data = await res.json();
            if (data.code === 200) {
                if (data.data) {
                    setImages(prev => prev.map(img => img.id === id ? data.data : img));
                } else {
                    fetchImages();
                }
            } else {
                alert(data.message || '扫描请求失败');
                fetchImages(); // 回滚
            }
        } catch (e) {
            console.error(e);
            // alert('网络错误');
            fetchImages();
        }
    };

    const handleResolveRisk = async (id: number) => {
        setImages(images.map(img => img.id === id ? { ...img, status: 'resolving' } : img));

        try {
            const res = await fetch(`/api/images/resolve`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            const data = await res.json();
            if (data.code === 200) {
                if (data.data) {
                    setImages(prev => prev.map(img => img.id === id ? data.data : img));
                } else {
                    fetchImages();
                }
            } else {
                alert(data.message || '处理失败');
                fetchImages();
            }
        } catch (e) {
            console.error(e);
            fetchImages();
        }
    };

    const toggleImageTimer = async (id: number) => {
        try {
            const res = await fetch(`/api/images/timer`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            const data = await res.json();
            if (data.code === 200) {
                fetchImages();
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleCreateImage = async () => {
        if (!newImage.name) return;
        setIsCreating(true);

        try {
            const res = await fetch('/api/images/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newImage)
            });
            const data = await res.json();
            if (data.code === 200) {
                alert('镜像创建成功');
                setIsCreateModalOpen(false);
                setNewImage({
                    name: '', tag: 'v1.0', size: '0MB', description: '',
                    baseImage: 'ubuntu:22.04', sourceType: 'git', sourceUrl: '', buildArgs: '', autoScan: true,
                    fileName: '', fileSize: ''
                });
                fetchImages();
            } else {
                alert(`创建失败: ${data.message || '未知错误'}`);
            }
        } catch (e) {
            console.error(e);
            alert('网络错误');
        } finally {
            setIsCreating(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            const size = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
            setNewImage({
                ...newImage,
                fileName: file.name,
                fileSize: size
            });
        }
    };

    return (
        <div className={`layout-app-container ${theme}`}>
            {/* 侧边栏 */}
            <aside className={`layout-sidebar ${sidebarOpen ? 'w-64' : 'w-20'}`}>
                <div className="layout-sidebar-header">
                    {sidebarOpen && (
                        <div className="flex items-center space-x-2">
                            <Server className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                            <h1 className="text-xl font-bold text-gray-800 dark:text-white">智能云管理</h1>
                        </div>
                    )}
                    {!sidebarOpen && <Server className="h-6 w-6 text-blue-600 dark:text-blue-400 mx-auto" />}
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="p-1 rounded-md text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300"
                    >
                        <Menu className={`h-5 w-5 transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} />
                    </button>
                </div>

                <nav className="layout-sidebar-nav">
                    <ul className="space-y-1">
                        {/* <li>
                            <Link to="/" className="layout-sidebar-link layout-sidebar-link-inactive">
                                <BarChart2 className="h-5 w-5 mr-3" />
                                {sidebarOpen && <span>仪表盘</span>}
                            </Link>
                        </li> */}
                        <li>
                            <Link to="/compute-power" className="layout-sidebar-link layout-sidebar-link-inactive">
                                <Cpu className="h-5 w-5 mr-3" />
                                {sidebarOpen && <span>算力调度</span>}
                            </Link>
                        </li>
                        <li>
                            <Link to="/resource-monitoring" className="layout-sidebar-link layout-sidebar-link-inactive">
                                <Database className="h-5 w-5 mr-3" />
                                {sidebarOpen && <span>资源监控</span>}
                            </Link>
                        </li>
                        <li>
                            <Link to="/business-management" className="layout-sidebar-link layout-sidebar-link-inactive">
                                <Zap className="h-5 w-5 mr-3" />
                                {sidebarOpen && <span>业务管理</span>}
                            </Link>
                        </li>
                        {user?.role === 'admin' && (
                            <li>
                                <Link to="/compute-services" className="layout-sidebar-link layout-sidebar-link-active">
                                    <Activity className="h-5 w-5 mr-3" />
                                    {sidebarOpen && <span>算力监控服务</span>}
                                </Link>
                            </li>
                        )}
                    </ul>
                </nav>

                <div className="layout-sidebar-footer">
                    <button
                        onClick={toggleTheme}
                        className="flex items-center justify-center w-full px-3 py-2 text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                        {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                        {sidebarOpen && <span className="ml-3">{theme === 'light' ? '切换暗色' : '切换亮色'}</span>}
                    </button>
                </div>
            </aside>

            {/* 主内容区域 */}
            <div className="layout-main-content-wrapper">
                <header className="layout-header">
                    <div className="layout-header-content">
                        <div className="flex items-center">
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="p-2 mr-4 rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 md:hidden"
                            >
                                <Menu className="h-6 w-6" />
                            </button>
                            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">算力监控服务</h2>
                        </div>

                        <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-2 ml-2">
                                <div className="hidden md:block">
                                    <div className="text-sm font-medium text-gray-800 dark:text-white">{displayName}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">{displayRole}</div>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 hover:text-red-500 dark:hover:text-red-400 ml-2 shadow-sm border border-transparent hover:border-gray-200 dark:hover:border-gray-600 transition-all"
                                    title="退出登录"
                                >
                                    <LogOut className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="computeservices-main">
                    <div className="computeservices-content-wrapper">

                        {/* 运营与调度服务 */}
                        <div>
                            <div className="computeservices-header-section mb-6">
                                <div>
                                    <h3 className="computeservices-title">算力运营、监控与调度</h3>
                                    <p className="computeservices-subtitle">
                                        资源池化管理、计量计费、供需匹配与服务化输出
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                                <div className="computeservices-grid-card">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="computeservices-card-icon bg-blue-100 dark:bg-blue-900 mb-0">
                                            <Server className="text-blue-600 dark:text-blue-400 h-6 w-6" />
                                        </div>
                                        <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">3,456</span>
                                    </div>
                                    <h4 className="computeservices-card-title">总实例数</h4>
                                    <p className="computeservices-card-desc mb-3">平台纳管的计算实例总数量</p>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '100%' }}></div>
                                    </div>
                                </div>
                                <div className="computeservices-grid-card">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="computeservices-card-icon bg-green-100 dark:bg-green-900 mb-0">
                                            <Activity className="text-green-600 dark:text-green-400 h-6 w-6" />
                                        </div>
                                        <span className="text-2xl font-bold text-green-600 dark:text-green-400">2,890</span>
                                    </div>
                                    <h4 className="computeservices-card-title">活跃实例</h4>
                                    <p className="computeservices-card-desc mb-3">当前正在运行任务的实例</p>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '83%' }}></div>
                                    </div>
                                </div>
                                <div className="computeservices-grid-card">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="computeservices-card-icon bg-purple-100 dark:bg-purple-900 mb-0">
                                            <Cpu className="text-purple-600 dark:text-purple-400 h-6 w-6" />
                                        </div>
                                        <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">78.5%</span>
                                    </div>
                                    <h4 className="computeservices-card-title">资源利用率</h4>
                                    <p className="computeservices-card-desc mb-3">全局计算资源平均使用效率</p>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                        <div className="bg-purple-600 h-2 rounded-full" style={{ width: '78.5%' }}></div>
                                    </div>
                                </div>
                                <div className="computeservices-grid-card">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="computeservices-card-icon bg-amber-100 dark:bg-amber-900 mb-0">
                                            <Clock className="text-amber-600 dark:text-amber-400 h-6 w-6" />
                                        </div>
                                        <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">12,450 h</span>
                                    </div>
                                    <h4 className="computeservices-card-title">运行时长</h4>
                                    <p className="computeservices-card-desc mb-3">本周期累计有效计算时长</p>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                        <div className="bg-amber-600 h-2 rounded-full" style={{ width: '100%' }}></div>
                                    </div>
                                </div>
                                <div className="computeservices-grid-card">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="computeservices-card-icon bg-cyan-100 dark:bg-cyan-900 mb-0">
                                            <BarChart2 className="text-cyan-600 dark:text-cyan-400 h-6 w-6" />
                                        </div>
                                        <span className="text-lg font-bold text-cyan-600 dark:text-cyan-400">分布健康</span>
                                    </div>
                                    <h4 className="computeservices-card-title">资源利用率分布</h4>
                                    <p className="computeservices-card-desc mb-3">低/中/高负载: 20/50/30%</p>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 flex overflow-hidden">
                                        <div className="bg-green-500 h-2" style={{ width: '20%' }} title="低负载"></div>
                                        <div className="bg-blue-500 h-2" style={{ width: '50%' }} title="中负载"></div>
                                        <div className="bg-orange-500 h-2" style={{ width: '30%' }} title="高负载"></div>
                                    </div>
                                </div>
                                <div className="computeservices-grid-card">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="computeservices-card-icon bg-indigo-100 dark:bg-indigo-900 mb-0">
                                            <Layers className="text-indigo-600 dark:text-indigo-400 h-6 w-6" />
                                        </div>
                                        <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">GPU主导</span>
                                    </div>
                                    <h4 className="computeservices-card-title">实例类型分布</h4>
                                    <p className="computeservices-card-desc mb-3">GPU/CPU/其他: 75/20/5%</p>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 flex overflow-hidden">
                                        <div className="bg-indigo-600 h-2" style={{ width: '75%' }} title="GPU"></div>
                                        <div className="bg-blue-500 h-2" style={{ width: '20%' }} title="CPU"></div>
                                        <div className="bg-gray-400 h-2" style={{ width: '5%' }} title="Other"></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 镜像管理服务 */}
                        <div>
                            <div className="computeservices-header-section mb-6">
                                <div>
                                    <h3 className="computeservices-title">镜像管理服务</h3>
                                    <p className="computeservices-subtitle">
                                        镜像制作、仓库管理、分发部署与安全扫描
                                    </p>
                                </div>
                                <div className="computeservices-header-actions flex space-x-3">
                                    <button
                                        onClick={() => setIsCreateModalOpen(true)}
                                        className="computeservices-create-btn"
                                    >
                                        <Plus className="h-4 w-4 mr-2" />制作镜像
                                    </button>
                                </div>
                            </div>

                            <div className="computeservices-table-card">
                                <div className="computeservices-table-header">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">镜像仓库列表</h3>
                                </div>
                                <div className="computeservices-table-container">
                                    <table className="computeservices-table">
                                        <thead className="computeservices-thead">
                                            <tr>
                                                <th className="computeservices-th">镜像名称</th>
                                                <th className="computeservices-th">标签</th>
                                                <th className="computeservices-th">大小</th>
                                                <th className="computeservices-th">创建时间</th>
                                                <th className="computeservices-th">安全状态</th>
                                                <th className="computeservices-th">漏洞数</th>
                                                <th className="computeservices-th">到期日期</th>
                                                <th className="computeservices-th text-right">操作</th>
                                            </tr>
                                        </thead>
                                        <tbody className="computeservices-tbody">
                                            {currentImages.map((img) => (
                                                <tr key={img.id} className="computeservices-tr">
                                                    <td className="computeservices-td">
                                                        <div className="flex items-center">
                                                            <Box className="h-5 w-5 text-blue-500 mr-2" />
                                                            <span className="font-medium text-gray-900 dark:text-white">{img.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="computeservices-td text-gray-500 dark:text-gray-400">{img.tag}</td>
                                                    <td className="computeservices-td text-gray-500 dark:text-gray-400">{img.size}</td>
                                                    <td className="computeservices-td text-gray-500 dark:text-gray-400">{img.created}</td>
                                                    <td className="computeservices-td">{getStatusBadge(img.status)}</td>
                                                    <td className="computeservices-td">
                                                        {['unscanned', 'scanning'].includes(img.status) ? (
                                                            <span className="text-gray-400">-</span>
                                                        ) : (
                                                            <span className={`${img.vulnerabilities > 0 ? 'text-red-500 font-bold' : 'text-green-500'}`}>
                                                                {img.vulnerabilities}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="computeservices-td">
                                                        <div className="flex items-center space-x-2">
                                                            {/* @ts-ignore */}
                                                            <span className={`text-sm ${img.timerActive ? 'text-amber-600 dark:text-amber-500' : 'text-gray-400'}`}>
                                                                {/* @ts-ignore */}
                                                                {img.timerActive ? `${img.expiryDays}天${img.expiryHours}小时` : '未开启'}
                                                            </span>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    toggleImageTimer(img.id);
                                                                }}
                                                                /* @ts-ignore */
                                                                title={img.timerActive ? "取消计时" : "恢复计时"}
                                                                className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                                                                    /* @ts-ignore */
                                                                    img.timerActive ? 'bg-purple-600' : 'bg-gray-200 dark:bg-gray-700'
                                                                    }`}
                                                            >
                                                                <span
                                                                    aria-hidden="true"
                                                                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                                                        /* @ts-ignore */
                                                                        img.timerActive ? 'translate-x-4' : 'translate-x-0'
                                                                        }`}
                                                                />
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td className="computeservices-td text-right">
                                                        <div className="flex justify-end space-x-3">
                                                            {img.status === 'unscanned' ? (
                                                                <button
                                                                    onClick={() => handleScan(img.id)}
                                                                    className="computeservices-action-btn text-blue-500 hover:text-blue-600"
                                                                    title="安全扫描"
                                                                >
                                                                    <Shield className="h-5 w-5" />
                                                                </button>
                                                            ) : img.status === 'scanning' ? (
                                                                <span className="computeservices-action-btn text-blue-400 cursor-not-allowed">
                                                                    <RefreshCw className="h-5 w-5 animate-spin" />
                                                                </span>
                                                            ) : (img.status === 'risk' || img.status === 'warning') ? (
                                                                <button
                                                                    onClick={() => handleResolveRisk(img.id)}
                                                                    className="computeservices-action-btn text-amber-500 hover:text-amber-600"
                                                                    title="处理风险"
                                                                >
                                                                    <RefreshCw className="h-5 w-5" />
                                                                </button>
                                                            ) : img.status === 'resolving' ? (
                                                                <span className="computeservices-action-btn text-amber-400 cursor-not-allowed">
                                                                    <RefreshCw className="h-5 w-5 animate-spin" />
                                                                </span>
                                                            ) : (
                                                                <span className="text-gray-300">
                                                                    <Shield className="h-5 w-5" />
                                                                </span>
                                                            )}

                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {/* Pagination Controls */}
                                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between bg-white dark:bg-gray-800 rounded-b-xl">
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                        显示 {Math.min(indexOfFirstItem + 1, images.length)} 到 {Math.min(indexOfLastItem, images.length)} 条，共 {images.length} 条
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button
                                            onClick={() => handlePageChange(currentPage - 1)}
                                            disabled={currentPage === 1}
                                            className={`p-2 rounded-md border border-gray-300 dark:border-gray-600 ${currentPage === 1 ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>

                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                            <button
                                                key={page}
                                                onClick={() => handlePageChange(page)}
                                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${currentPage === page
                                                    ? 'bg-blue-600 text-white'
                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                                    }`}
                                            >
                                                {page}
                                            </button>
                                        ))}

                                        <button
                                            onClick={() => handlePageChange(currentPage + 1)}
                                            disabled={currentPage === totalPages || totalPages === 0}
                                            className={`p-2 rounded-md border border-gray-300 dark:border-gray-600 ${currentPage === totalPages || totalPages === 0 ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 用户列表服务 */}
                        <div className="mt-8">
                            <div className="computeservices-header-section mb-6">
                                <div>
                                    <h3 className="computeservices-title">用户资源列表</h3>
                                    <p className="computeservices-subtitle">
                                        查看和管理平台用户及其分配的计算资源
                                    </p>
                                </div>
                                <div className="computeservices-header-actions">
                                    <button
                                        onClick={() => setIsUserModalOpen(true)}
                                        className="computeservices-create-btn bg-indigo-600 hover:bg-indigo-700"
                                    >
                                        <UserPlus className="h-4 w-4 mr-2" />创建账号
                                    </button>
                                </div>
                            </div>

                            <div className="computeservices-table-card">
                                <div className="computeservices-table-header">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">用户列表</h3>
                                </div>
                                <div className="computeservices-table-container">
                                    <table className="computeservices-table">
                                        <thead className="computeservices-thead">
                                            <tr>
                                                <th className="computeservices-th">用户名</th>
                                                <th className="computeservices-th">CPU配额(卡)</th>
                                                <th className="computeservices-th">CPU使用</th>
                                                <th className="computeservices-th">内存配额(GB)</th>
                                                <th className="computeservices-th">内存使用</th>
                                                <th className="computeservices-th">硬盘配额(TB)</th>
                                                <th className="computeservices-th">硬盘使用</th>
                                            </tr>
                                        </thead>
                                        <tbody className="computeservices-tbody">
                                            {currentUsers.map((u) => (
                                                <tr key={u.id} className="computeservices-tr">
                                                    <td className="computeservices-td">
                                                        <div className="flex items-center">
                                                            <UserPlus className="h-5 w-5 text-indigo-500 mr-2" />
                                                            <span className="font-medium text-gray-900 dark:text-white">{u.username}</span>
                                                        </div>
                                                    </td>
                                                    <td className="computeservices-td text-gray-900 dark:text-white">{u.totalCpu}</td>
                                                    <td className="computeservices-td text-blue-500 font-medium">{u.usedCpu}</td>
                                                    <td className="computeservices-td text-gray-900 dark:text-white">{u.totalMemory}</td>
                                                    <td className="computeservices-td text-green-500 font-medium">{u.usedMemory}</td>
                                                    <td className="computeservices-td text-gray-900 dark:text-white">{u.totalHdd}</td>
                                                    <td className="computeservices-td text-purple-500 font-medium">{u.usedHdd}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                {/* Pagination Controls */}
                                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between bg-white dark:bg-gray-800 rounded-b-xl">
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                        显示 {Math.min(indexOfFirstUser + 1, userList.length)} 到 {Math.min(indexOfLastUser, userList.length)} 条，共 {userList.length} 条
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button
                                            onClick={() => handleUserPageChange(currentUserPage - 1)}
                                            disabled={currentUserPage === 1}
                                            className={`p-2 rounded-md border border-gray-300 dark:border-gray-600 ${currentUserPage === 1 ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>

                                        {Array.from({ length: totalUserPages }, (_, i) => i + 1).map(page => (
                                            <button
                                                key={page}
                                                onClick={() => handleUserPageChange(page)}
                                                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${currentUserPage === page
                                                    ? 'bg-blue-600 text-white'
                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                                    }`}
                                            >
                                                {page}
                                            </button>
                                        ))}

                                        <button
                                            onClick={() => handleUserPageChange(currentUserPage + 1)}
                                            disabled={currentUserPage === totalUserPages || totalUserPages === 0}
                                            className={`p-2 rounded-md border border-gray-300 dark:border-gray-600 ${currentUserPage === totalUserPages || totalUserPages === 0 ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </main >
            </div>


            {/* 创建镜像模态框 */}
            {
                isCreateModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden transform transition-all scale-100">
                            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">制作新镜像</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">配置并构建您的业务容器镜像</p>
                                </div>
                                <button
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                                {/* 基础信息 */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            <span className="text-red-500 mr-1">*</span>镜像名称
                                        </label>
                                        <input
                                            type="text"
                                            value={newImage.name}
                                            onChange={(e) => setNewImage({ ...newImage, name: e.target.value })}
                                            placeholder="例如: my-app-service"
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                        />
                                        <p className="mt-1 text-xs text-gray-500">仅支持小写字母、数字和连字符</p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">标签 (Tag)</label>
                                        <input
                                            type="text"
                                            value={newImage.tag}
                                            onChange={(e) => setNewImage({ ...newImage, tag: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">基础镜像</label>
                                        <select
                                            value={newImage.baseImage}
                                            onChange={(e) => setNewImage({ ...newImage, baseImage: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                        >
                                            <option value="ubuntu:22.04">ubuntu:22.04</option>
                                            <option value="alpine:3.18">alpine:3.18</option>
                                            <option value="python:3.9-slim">python:3.9-slim</option>
                                            <option value="node:18-alpine">node:18-alpine</option>
                                            <option value="golang:1.20">golang:1.20</option>
                                        </select>
                                    </div>
                                </div>

                                {/* 构建源 */}
                                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">代码来源</h4>
                                    <div className="flex space-x-4 mb-4">
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                checked={newImage.sourceType === 'git'}
                                                onChange={() => setNewImage({ ...newImage, sourceType: 'git' })}
                                                className="text-blue-600 focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700 dark:text-gray-300">Git 仓库</span>
                                        </label>
                                        <label className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="radio"
                                                checked={newImage.sourceType === 'upload'}
                                                onChange={() => setNewImage({ ...newImage, sourceType: 'upload' })}
                                                className="text-blue-600 focus:ring-blue-500"
                                            />
                                            <span className="text-sm text-gray-700 dark:text-gray-300">本地上传</span>
                                        </label>
                                    </div>

                                    {newImage.sourceType === 'git' ? (
                                        <div className="space-y-3">
                                            <input
                                                type="text"
                                                value={newImage.sourceUrl}
                                                onChange={(e) => setNewImage({ ...newImage, sourceUrl: e.target.value })}
                                                placeholder="https://github.com/username/repository.git"
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white font-mono text-sm"
                                            />
                                            <div className="flex space-x-4">
                                                <input
                                                    type="text"
                                                    placeholder="Branch (default: main)"
                                                    className="w-1/3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                                />
                                                <input
                                                    type="text"
                                                    placeholder="Dockerfile Path (default: ./Dockerfile)"
                                                    className="w-2/3 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-sm"
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center bg-gray-50 dark:bg-gray-800/50">
                                            <input
                                                type="file"
                                                id="file-upload"
                                                className="hidden"
                                                onChange={handleFileChange}
                                                accept=".zip,.tar.gz"
                                            />
                                            {newImage.fileName ? (
                                                <div className="flex flex-col items-center">
                                                    <Box className="h-10 w-10 text-blue-500 mb-2" />
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{newImage.fileName}</p>
                                                    <p className="text-xs text-gray-500">{newImage.fileSize}</p>
                                                    <button
                                                        onClick={() => setNewImage({ ...newImage, fileName: '', fileSize: '' })}
                                                        className="mt-2 text-xs text-red-500 hover:text-red-600"
                                                    >
                                                        移除文件
                                                    </button>
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="text-gray-500 dark:text-gray-400 mb-2">拖拽文件到此处，或点击上传</div>
                                                    <label
                                                        htmlFor="file-upload"
                                                        className="px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-sm shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors cursor-pointer inline-block"
                                                    >
                                                        选择文件
                                                    </label>
                                                    <p className="mt-2 text-xs text-gray-400">支持 .zip, .tar.gz 格式</p>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* 高级配置 */}
                                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">构建配置</h4>
                                    <div className="grid grid-cols-1 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">构建参数 (Build Args)</label>
                                            <textarea
                                                value={newImage.buildArgs}
                                                onChange={(e) => setNewImage({ ...newImage, buildArgs: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white font-mono text-sm h-20"
                                                placeholder="KEY=VALUE&#10;ANOTHER_KEY=VALUE"
                                            />
                                        </div>

                                        <div className="flex items-center space-x-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
                                            <input
                                                type="checkbox"
                                                id="autoScan"
                                                checked={newImage.autoScan}
                                                onChange={(e) => setNewImage({ ...newImage, autoScan: e.target.checked })}
                                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                            />
                                            <label htmlFor="autoScan" className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                                                构建完成后自动进行<span className="font-medium text-blue-600 dark:text-blue-400 mx-1">安全漏洞扫描</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3 bg-gray-50 dark:bg-gray-800/50">
                                <button
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                >
                                    取消
                                </button>
                                <button
                                    onClick={handleCreateImage}
                                    disabled={isCreating}
                                    className={`px-6 py-2 bg-blue-600 text-white rounded-lg transition-colors shadow-md flex items-center ${isCreating ? 'opacity-70 cursor-not-allowed' : 'hover:bg-blue-700'}`}
                                >
                                    {isCreating && <RefreshCw className="h-4 w-4 mr-2 animate-spin" />}
                                    {isCreating ? '正在构建...' : '开始构建'}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* 创建用户模态框 */}
            {
                isUserModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden transform transition-all scale-100">
                            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">创建新账号</h3>
                                </div>
                                <button
                                    onClick={() => setIsUserModalOpen(false)}
                                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        用户名
                                    </label>
                                    <input
                                        type="text"
                                        value={newAccount.username}
                                        onChange={(e) => setNewAccount({ ...newAccount, username: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        密码
                                    </label>
                                    <input
                                        type="password"
                                        value={newAccount.password}
                                        onChange={(e) => setNewAccount({ ...newAccount, password: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        分配CPU(卡)
                                    </label>
                                    <input
                                        type="number"
                                        value={newAccount.totalCpu}
                                        onChange={(e) => setNewAccount({ ...newAccount, totalCpu: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        分配内存(GB)
                                    </label>
                                    <input
                                        type="number"
                                        value={newAccount.totalMemory}
                                        onChange={(e) => setNewAccount({ ...newAccount, totalMemory: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        分配硬盘(TB)
                                    </label>
                                    <input
                                        type="number"
                                        value={newAccount.totalHdd}
                                        onChange={(e) => setNewAccount({ ...newAccount, totalHdd: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                    />
                                </div>
                            </div>
                            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3 bg-gray-50 dark:bg-gray-800/50">
                                <button
                                    onClick={() => setIsUserModalOpen(false)}
                                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                >
                                    取消
                                </button>
                                <button
                                    onClick={handleCreateUser}
                                    disabled={isRegistering}
                                    className={`px-6 py-2 bg-indigo-600 text-white rounded-lg transition-colors shadow-md flex items-center ${isRegistering ? 'opacity-70 cursor-not-allowed' : 'hover:bg-indigo-700'}`}
                                >
                                    {isRegistering && <RefreshCw className="h-4 w-4 mr-2 animate-spin" />}
                                    {isRegistering ? '提交中...' : '确认创建'}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
