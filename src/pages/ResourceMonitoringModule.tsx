import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import {
  Cpu, Database, Zap, Server, Search, Filter,
  MoreVertical, Settings, Menu, User, Bell, HelpCircle,
  Moon, Sun, AlertTriangle, HardDrive, Network, Thermometer,
  Activity, Power, CheckCircle, XCircle, RefreshCw, Download, ChevronRight, LogOut,
  BarChart2, ChevronLeft
} from 'lucide-react';
import {
  AreaChart, Area, PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { useAuth } from '@/contexts/authContext';
import { useNavigate } from 'react-router-dom';
import '@/style/Layout.css';
import '@/style/ResourceMonitoringModule.css';

interface ClusterServer {
  id: number;
  name: string;
  ip: string;
  status: string;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  temperature: number;
  uptime: string;
}

interface StoragePool {
  id: number;
  name: string;
  totalCapacity: number;
  primaryUsed: number;
  replicaUsed: number;
  type: string;
  expiryDays?: number;
  expiryHours?: number;
  timerActive?: boolean;
}

interface BareMetalServer {
  id: string;
  name: string;
  bmcIp: string;
  sn: string;
  model: string;
  os: string;
  raid: string;
  status: string;
  powerStatus: string;
  health: string;
  cpuTemp: number;
  cpuUsage: number;
  memUsage: number;
  loading?: boolean;
}

const alertData = [
  { id: 1, type: "温度过高", server: "server-03", time: "5分钟前", level: "警告" },
  { id: 2, type: "磁盘使用率高", server: "server-01", time: "15分钟前", level: "警告" },
  { id: 3, type: "服务器离线", server: "server-05", time: "30分钟前", level: "错误" },
  { id: 4, type: "网络流量异常", server: "server-02", time: "2小时前", level: "警告" },
];

export default function ResourceMonitoringModule() {
  const { theme, toggleTheme } = useTheme();
  const [serverList, setServerList] = useState<ClusterServer[]>([]);
  const [totalServers, setTotalServers] = useState(0);
  const [storageList, setStorageList] = useState<StoragePool[]>([]);
  const [bareMetalList, setBareMetalList] = useState<BareMetalServer[]>([]);
  const [showReplicas, setShowReplicas] = useState(false);
  const [activeTab, setActiveTab] = useState<'monitoring' | 'bare-metal'>('monitoring');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const totalPages = Math.ceil(totalServers / itemsPerPage);

  const [currentBareMetalPage, setCurrentBareMetalPage] = useState(1);
  const bareMetalItemsPerPage = 5;

  const indexOfLastBareMetal = currentBareMetalPage * bareMetalItemsPerPage;
  const indexOfFirstBareMetal = indexOfLastBareMetal - bareMetalItemsPerPage;
  const currentBareMetalList = bareMetalList.slice(indexOfFirstBareMetal, indexOfLastBareMetal);
  const totalBareMetalPages = Math.ceil(bareMetalList.length / bareMetalItemsPerPage);

  const handleBareMetalPageChange = (page: number) => {
    setCurrentBareMetalPage(page);
  };

  useEffect(() => {
    if (currentBareMetalPage > totalBareMetalPages && totalBareMetalPages > 0) {
      setCurrentBareMetalPage(totalBareMetalPages);
    }
  }, [totalBareMetalPages, currentBareMetalPage]);

  const fetchClusterServers = async () => {
    try {
      const res = await fetch(`/api/cluster/server/list?pageNum=${currentPage}&pageSize=${itemsPerPage}`);
      const result = await res.json();
      if (result.code === 200) {
        setServerList(result.data.records);
        setTotalServers(result.data.total);
      }
    } catch (error) {
      console.error("Failed to fetch cluster servers", error);
    }
  };

  const fetchStorageOverview = async () => {
    try {
      const res = await fetch('/api/storage/overview');
      const result = await res.json();
      if (result.code === 200) {
        const enhancedData = result.data.map((item: any) => ({
          ...item,
          expiryDays: Math.floor(Math.random() * 30) + 1,
          expiryHours: Math.floor(Math.random() * 24),
          timerActive: true
        }));
        setStorageList(enhancedData);
      }
    } catch (error) {
      console.error("Failed to fetch storage overview", error);
    }
  };

  const fetchBareMetalServers = async () => {
    try {
      // For now we still simulate fetching user list but we can support server-side pagination later
      // The prompt asks to add pagination logic similar to ComputeServicesModule which did client-side pagination for images
      const res = await fetch('/api/bare-metal/list');
      const result = await res.json();
      if (result.code === 200) {
        setBareMetalList(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch bare metal servers", error);
    }
  };

  useEffect(() => {
    if (activeTab === 'monitoring') {
      fetchClusterServers();
      fetchStorageOverview();
    } else {
      fetchBareMetalServers();
    }
  }, [activeTab, currentPage]);

  const [selectedServer, setSelectedServer] = useState<any>(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [installConfig, setInstallConfig] = useState({ os: 'Ubuntu 22.04 LTS', raid: 'RAID 5', hostname: '', password: '' });
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const handleOpenInstallModal = (server: any) => {
    setSelectedServer(server);
    setInstallConfig({ ...installConfig, hostname: server.name });
    setIsInstallModalOpen(true);
  };

  const handleInstallSubmit = () => {
    // 根据用户要求，目前暂无安装接口，保留模拟逻辑
    setBareMetalList(prev => prev.map(s =>
      s.id === selectedServer.id ? { ...s, status: 'installing', os: 'Installing...', raid: installConfig.raid } : s
    ));
    setIsInstallModalOpen(false);

    // 模拟安装完成
    setTimeout(() => {
      fetchBareMetalServers();
    }, 5000);
  };

  const handleViewDetail = (server: any) => {
    setSelectedServer(server);
    setIsDetailModalOpen(true);
  };

  const togglePower = async (id: string, currentStatus: string) => {
    const action = currentStatus === 'on' ? 'off' : 'on';
    setBareMetalList(prev => prev.map(s => s.id === id ? { ...s, loading: true } : s));
    try {
      const res = await fetch(`/api/bare-metal/power/${id}?action=${action}`, { method: 'POST' });
      const result = await res.json();
      if (result.code === 200) {
        fetchBareMetalServers();
      } else {
        alert(result.message || "操作失败");
        setBareMetalList(prev => prev.map(s => s.id === id ? { ...s, loading: false } : s));
      }
    } catch (error) {
      console.error("Power control failed", error);
      setBareMetalList(prev => prev.map(s => s.id === id ? { ...s, loading: false } : s));
    }
  };



  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleReplicaTimer = (id: number) => {
    setStorageList(prev => prev.map(item =>
      item.id === id ? { ...item, timerActive: !item.timerActive } : item
    ));
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // 模拟用户信息
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayRole = user?.role === 'admin' ? '系统管理员' : '普通用户';
  const displayName = user?.account || '未登录';

  // 获取状态样式
  const getStatusClass = (status: string) => {
    if (status === "正常") return "status-normal";
    if (status === "警告") return "status-warning";
    if (status === "错误" || status === "故障") return "status-error";
    return "status-unknown";
  };

  // 获取使用率样式
  const getUsageClass = (usage: number) => {
    if (usage >= 80) return "usage-high";
    if (usage >= 60) return "usage-medium";
    return "usage-normal";
  };

  return (
    <div className={`layout-app-container ${theme}`}>
      {/* 侧边栏 */}
      <aside
        className={`layout-sidebar ${sidebarOpen ? 'w-64' : 'w-20'}`}
      >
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
              <Link
                to="/"
                className="layout-sidebar-link layout-sidebar-link-inactive"
              >
                <BarChart2 className="h-5 w-5 mr-3" />
                {sidebarOpen && <span>仪表盘</span>}
              </Link>
            </li> */}
            <li>
              <Link
                to="/compute-power"
                className="layout-sidebar-link layout-sidebar-link-inactive"
              >
                <Cpu className="h-5 w-5 mr-3" />
                {sidebarOpen && <span>算力调度</span>}
              </Link>
            </li>
            <li>
              <Link
                to="/resource-monitoring"
                className="layout-sidebar-link layout-sidebar-link-active"
              >
                <Database className="h-5 w-5 mr-3" />
                {sidebarOpen && <span>资源监控</span>}
              </Link>
            </li>
            <li>
              <Link
                to="/business-management"
                className="layout-sidebar-link layout-sidebar-link-inactive"
              >
                <Zap className="h-5 w-5 mr-3" />
                {sidebarOpen && <span>业务管理</span>}
              </Link>
            </li>
            {user?.role === 'admin' && (
              <li>
                <Link
                  to="/compute-services"
                  className="layout-sidebar-link layout-sidebar-link-inactive"
                >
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
        {/* 顶部导航栏 */}
        <header className="layout-header">
          <div className="layout-header-content">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 mr-4 rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 md:hidden"
              >
                <Menu className="h-6 w-6" />
              </button>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">资源监控模块</h2>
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

        {/* 内容区域 */}
        <main className="resource-main">
          <div className="resource-content-wrapper">
            {/* 标题和Tabs */}
            <div className="resource-header-section flex flex-col md:flex-row md:items-center justify-between mb-6">
              <div>
                <h3 className="resource-title">
                  {activeTab === 'monitoring' ? '资源监控总览' : '裸金属服务器纳管'}
                </h3>
                <p className="resource-subtitle">
                  {activeTab === 'monitoring'
                    ? '实时监控所有服务器和存储资源的运行状态'
                    : '统一管理裸金属服务器，支持OS安装、RAID配置及硬件监控'}
                </p>
              </div>
              <div className="bg-gray-100 dark:bg-gray-700 p-1 rounded-lg inline-flex mt-4 md:mt-0">
                <button
                  onClick={() => setActiveTab('monitoring')}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'monitoring'
                    ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                  资源监控
                </button>
                <button
                  onClick={() => setActiveTab('bare-metal')}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'bare-metal'
                    ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                >
                  裸金属纳管
                </button>
              </div>
            </div>

            {activeTab === 'monitoring' ? (
              <>
                {/* 告警概览卡片 */}
                <div className="resource-alert-card">
                  <div className="resource-alert-header">
                    <h3 className="resource-alert-title">
                      <AlertTriangle className="h-5 w-5 text-amber-500 mr-2" />
                      告警概览
                    </h3>
                  </div>

                  <div className="resource-alert-stats-grid">
                    <div className="resource-alert-stat-item">
                      <div className="resource-alert-icon-wrapper bg-red-100 dark:bg-red-900">
                        <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
                      </div>
                      <div>
                        <p className="resource-alert-stat-label">错误告警</p>
                        <h4 className="text-2xl font-bold text-red-600 dark:text-red-400">3</h4>
                      </div>
                    </div>

                    <div className="resource-alert-stat-item">
                      <div className="resource-alert-icon-wrapper bg-yellow-100 dark:bg-yellow-900">
                        <AlertTriangle className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                      </div>
                      <div>
                        <p className="resource-alert-stat-label">警告告警</p>
                        <h4 className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">12</h4>
                      </div>
                    </div>

                    <div className="resource-alert-stat-item">
                      <div className="resource-alert-icon-wrapper bg-green-100 dark:bg-green-900">
                        <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <p className="resource-alert-stat-label">正常运行</p>
                        <h4 className="text-2xl font-bold text-green-600 dark:text-green-400">42</h4>
                      </div>
                    </div>
                  </div>

                  <div className="resource-alert-list">
                    {alertData.map((alert) => (
                      <div key={alert.id} className="resource-alert-item">
                        <div className="resource-alert-item-content">
                          {alert.level === "错误" ? (
                            <div className="resource-alert-item-icon-wrapper bg-red-100 dark:bg-red-900">
                              <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                            </div>
                          ) : (
                            <div className="resource-alert-item-icon-wrapper bg-yellow-100 dark:bg-yellow-900">
                              <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                            </div>
                          )}
                          <div>
                            <h4 className="resource-alert-item-title">{alert.type}</h4>
                            <p className="resource-alert-item-subtitle">{alert.server} · {alert.time}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 性能监控图表 - 保持模拟数据展示趋势 */}
                <div className="resource-chart-card">
                  <div className="resource-chart-header">
                    <h3 className="resource-chart-title">集群性能监控</h3>

                  </div>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={[
                          { time: '00:00', cpu: 40, memory: 35, network: 20 },
                          { time: '03:00', cpu: 25, memory: 30, network: 10 },
                          { time: '06:00', cpu: 30, memory: 32, network: 15 },
                          { time: '09:00', cpu: 65, memory: 58, network: 55 },
                          { time: '12:00', cpu: 75, memory: 62, network: 65 },
                          { time: '15:00', cpu: 70, memory: 60, network: 60 },
                          { time: '18:00', cpu: 60, memory: 55, network: 50 },
                          { time: '21:00', cpu: 45, memory: 45, network: 30 },
                        ]}
                        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
                        <XAxis dataKey="time" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                        <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                        <Tooltip />
                        <Legend />
                        <Area type="monotone" dataKey="cpu" name="CPU使用率 (%)" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                        <Area type="monotone" dataKey="memory" name="内存使用率 (%)" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                        <Area type="monotone" dataKey="network" name="网络流量 (%)" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 服务器列表和存储概览 */}
                <div className="resource-grid-cols-servers">
                  {/* 服务器列表 */}
                  <div className="resource-server-list-card">
                    <div className="resource-table-header">
                      <div className="resource-table-header-content">
                        <h3 className="resource-table-title">
                          <Server className="h-5 w-5 text-blue-500 mr-2" />
                          服务器列表
                        </h3>
                      </div>
                    </div>

                    <div className="resource-table-container">
                      <table className="resource-table">
                        <thead className="resource-thead">
                          <tr>
                            <th scope="col" className="resource-th">
                              服务器名称
                            </th>
                            <th scope="col" className="resource-th">
                              IP地址
                            </th>
                            <th scope="col" className="resource-th">
                              状态
                            </th>
                            <th scope="col" className="resource-th">
                              CPU使用率
                            </th>
                            <th scope="col" className="resource-th">
                              内存使用率
                            </th>
                            <th scope="col" className="resource-th">
                              磁盘使用率
                            </th>
                            <th scope="col" className="resource-th">
                              温度
                            </th>
                            <th scope="col" className="resource-th">
                              运行时间
                            </th>
                          </tr>
                        </thead>
                        <tbody className="resource-tbody">
                          {serverList.map((server) => (
                            <tr key={server.id} className="resource-tr">
                              <td className="resource-td">
                                <div className="resource-td-name">{server.name}</div>
                              </td>
                              <td className="resource-td">
                                <span className="resource-td-text">{server.ip}</span>
                              </td>
                              <td className="resource-td">
                                <span className={`resource-status-badge ${getStatusClass(server.status)}`}>
                                  {server.status}
                                </span>
                              </td>
                              <td className="resource-td">
                                <div className="resource-td-flex">
                                  <Activity className="h-4 w-4 text-blue-500 mr-2" />
                                  <span className="resource-td-usage-text">{server.cpuUsage}%</span>
                                  <div className="resource-usage-bar-bg">
                                    <div className={`resource-usage-bar-fill ${getUsageClass(server.cpuUsage)}`} style={{ width: `${server.cpuUsage}%` }}></div>
                                  </div>
                                </div>
                              </td>
                              <td className="resource-td">
                                <div className="resource-td-flex">
                                  <Database className="h-4 w-4 text-green-500 mr-2" />
                                  <span className="resource-td-usage-text">{server.memoryUsage}%</span>
                                  <div className="resource-usage-bar-bg">
                                    <div className={`resource-usage-bar-fill ${getUsageClass(server.memoryUsage)}`} style={{ width: `${server.memoryUsage}%` }}></div>
                                  </div>
                                </div>
                              </td>
                              <td className="resource-td">
                                <div className="resource-td-flex">
                                  <HardDrive className="h-4 w-4 text-purple-500 mr-2" />
                                  <span className="resource-td-usage-text">{server.diskUsage}%</span>
                                  <div className="resource-usage-bar-bg">
                                    <div className={`resource-usage-bar-fill ${getUsageClass(server.diskUsage)}`} style={{ width: `${server.diskUsage}%` }}></div>
                                  </div>
                                </div>
                              </td>
                              <td className="resource-td">
                                <div className="resource-td-flex">
                                  <Thermometer className="h-4 w-4 text-red-500 mr-2" />
                                  <span className="resource-td-name">{server.temperature}°C</span>
                                </div>
                              </td>
                              <td className="resource-td">
                                <div className="resource-td-flex">
                                  <Power className="h-4 w-4 text-gray-500 mr-2" />
                                  <span className="resource-td-name">{server.uptime}</span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="resource-pagination-footer">
                      <div className="resource-pagination-content">
                        <div className="resource-pagination-text">
                          显示 {Math.min((currentPage - 1) * itemsPerPage + 1, totalServers)} 到 {Math.min(currentPage * itemsPerPage, totalServers)} 条，共 {totalServers} 条
                        </div>
                        <div className="resource-pagination-controls">
                          <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`resource-pagination-btn ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            上一页
                          </button>

                          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <button
                              key={page}
                              onClick={() => handlePageChange(page)}
                              className={currentPage === page ? "resource-pagination-btn-active" : "resource-pagination-btn"}
                            >
                              {page}
                            </button>
                          ))}

                          <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`resource-pagination-btn ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            下一页
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 存储概览 */}
                  <div className="resource-storage-card">
                    <div className="resource-storage-header flex justify-between items-center">
                      <h3 className="resource-storage-title">
                        <HardDrive className="h-5 w-5 text-purple-500 mr-2" />
                        存储概览
                      </h3>
                      <button
                        onClick={() => setShowReplicas(!showReplicas)}
                        className={`px-3 py-1 text-xs font-medium rounded-full transition-all flex items-center ${showReplicas
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300 ring-2 ring-purple-500 ring-opacity-50'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                          }`}
                      >
                        {showReplicas ? '返回原件' : '查看副本'}
                      </button>
                    </div>

                    <div className="resource-storage-content">
                      {storageList.map((storage, index) => {
                        const used = showReplicas ? storage.replicaUsed : storage.primaryUsed;
                        const usagePercent = (used / storage.totalCapacity) * 100;
                        return (
                          <div key={index} className="resource-storage-item">
                            <div className="resource-storage-item-header">
                              <h4 className="resource-storage-name">
                                {storage.name} {showReplicas && <span className="text-purple-500">(副本)</span>}
                              </h4>
                              {showReplicas ? (
                                <div className="flex items-center space-x-3">
                                  <span className={`text-xs ${storage.timerActive ? 'text-amber-600 dark:text-amber-500' : 'text-gray-400'}`}>
                                    {storage.timerActive ? `${storage.expiryDays}天${storage.expiryHours}小时后到期` : '计时暂停'}
                                  </span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleReplicaTimer(storage.id);
                                    }}
                                    title={storage.timerActive ? "暂停计时" : "恢复计时"}
                                    className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${storage.timerActive ? 'bg-purple-600' : 'bg-gray-200 dark:bg-gray-700'}`}
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${storage.timerActive ? 'translate-x-4' : 'translate-x-0'}`}
                                    />
                                  </button>
                                </div>
                              ) : (
                                <span className="resource-storage-value">{used}TB / {storage.totalCapacity}TB</span>
                              )}
                            </div>
                            <div className="resource-storage-bar-bg">
                              <div className={`resource-storage-bar-fill ${getUsageClass(usagePercent)}`}
                                style={{ width: `${usagePercent}%` }}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              /* 裸金属纳管模块 */
              <div className="flex flex-col space-y-6">

                {/* 服务器列表 */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 dark:bg-gray-750 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                        <tr>
                          <th className="px-6 py-4">服务器信息</th>
                          <th className="px-6 py-4">BMC IP</th>
                          <th className="px-6 py-4">操作系统</th>
                          <th className="px-6 py-4">RAID配置</th>
                          <th className="px-6 py-4">电源/状态</th>
                          <th className="px-6 py-4">硬件健康</th>
                          <th className="px-6 py-4 text-right">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {currentBareMetalList.map((server) => (
                          <tr key={server.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg mr-3">
                                  <Server className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900 dark:text-white">{server.name}</div>
                                  <div className="text-xs text-gray-500">{server.model}</div>
                                  <div className="text-xs text-gray-400">SN: {server.sn}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 font-mono">
                              {server.bmcIp}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                                {server.os === 'None' || server.os.startsWith('Installing') ? (
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${server.os.startsWith('Installing')
                                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                                    }`}>
                                    {server.os}
                                  </span>
                                ) : (
                                  <span className="flex items-center">
                                    <HardDrive className="h-4 w-4 mr-1.5 text-gray-400" />
                                    {server.os}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-600 dark:text-gray-300">{server.raid}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col space-y-1">
                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium w-fit ${server.loading
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                  : server.powerStatus === 'on'
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                  }`}>
                                  {server.loading ? (
                                    <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                                  ) : (
                                    <Power className="h-3 w-3 mr-1" />
                                  )}
                                  {server.loading
                                    ? (server.powerStatus === 'off' ? 'Starting...' : 'Stopping...')
                                    : (server.powerStatus === 'on' ? 'ON' : 'OFF')
                                  }
                                </span>
                                <span className="text-xs text-gray-500">{server.status}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center">
                                {server.health === 'normal' && <CheckCircle className="h-5 w-5 text-green-500 mr-2" />}
                                {server.health === 'warning' && <AlertTriangle className="h-5 w-5 text-yellow-500 mr-2" />}
                                {server.health === 'critical' && <XCircle className="h-5 w-5 text-red-500 mr-2" />}
                                <span className={`text-sm font-medium ${server.health === 'normal' ? 'text-green-600 dark:text-green-400' :
                                  server.health === 'warning' ? 'text-yellow-600 dark:text-yellow-400' :
                                    'text-red-600 dark:text-red-400'
                                  }`}>
                                  {server.health === 'normal' ? '健康' : server.health === 'warning' ? '警告' : '严重故障'}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <button
                                  onClick={() => handleViewDetail(server)}
                                  className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                  title="详情监控"
                                >
                                  <Activity className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleOpenInstallModal(server)}
                                  className="p-2 text-purple-600 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-900/20 rounded-lg transition-colors"
                                  title="安装系统/RAID"
                                >

                                  <Settings className="h-4 w-4" />
                                </button>
                                {server.powerStatus === 'off' ? (
                                  <button
                                    onClick={() => togglePower(server.id, 'off')}
                                    disabled={server.loading}
                                    className={`p-2 rounded-lg transition-colors ${server.loading
                                      ? 'text-gray-400 cursor-wait bg-gray-50 dark:bg-gray-700/50'
                                      : 'text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-900/20'}`}
                                    title="开机"
                                  >
                                    {server.loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Power className="h-4 w-4" />}
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => togglePower(server.id, 'on')}
                                    disabled={server.loading}
                                    className={`p-2 rounded-lg transition-colors ${server.loading
                                      ? 'text-gray-400 cursor-wait bg-gray-50 dark:bg-gray-700/50'
                                      : 'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20'}`}
                                    title="关机"
                                  >
                                    {server.loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Power className="h-4 w-4" />}
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Bare Metal Pagination Controls */}
                  <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between bg-white dark:bg-gray-800">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      显示 {Math.min(indexOfFirstBareMetal + 1, bareMetalList.length)} 到 {Math.min(indexOfLastBareMetal, bareMetalList.length)} 条，共 {bareMetalList.length} 条
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleBareMetalPageChange(currentBareMetalPage - 1)}
                        disabled={currentBareMetalPage === 1}
                        className={`p-2 rounded-md border border-gray-300 dark:border-gray-600 ${currentBareMetalPage === 1 ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      {Array.from({ length: totalBareMetalPages }, (_, i) => i + 1).map(page => (
                        <button
                          key={page}
                          onClick={() => handleBareMetalPageChange(page)}
                          className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${currentBareMetalPage === page
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                            }`}
                        >
                          {page}
                        </button>
                      ))}

                      <button
                        onClick={() => handleBareMetalPageChange(currentBareMetalPage + 1)}
                        disabled={currentBareMetalPage === totalBareMetalPages || totalBareMetalPages === 0}
                        className={`p-2 rounded-md border border-gray-300 dark:border-gray-600 ${currentBareMetalPage === totalBareMetalPages || totalBareMetalPages === 0 ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div >
        </main >



        {/* 裸金属安装/配置 Modal */}
        {
          isInstallModalOpen && selectedServer && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                      <Settings className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">服务器配置与系统安装</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">目标服务器: {selectedServer.name} ({selectedServer.ip || selectedServer.bmcIp})</p>
                    </div>
                  </div>
                  <button onClick={() => setIsInstallModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                    <XCircle className="h-6 w-6" />
                  </button>
                </div>

                <div className="p-8 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">基础配置</h4>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">重命名主机 (Hostname)</label>
                        <input
                          type="text"
                          value={installConfig.hostname}
                          onChange={e => setInstallConfig({ ...installConfig, hostname: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Root 密码</label>
                        <input
                          type="password"
                          placeholder="留空则生成随机密码"
                          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">系统与存储</h4>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">选择操作系统</label>
                        <select
                          value={installConfig.os}
                          onChange={e => setInstallConfig({ ...installConfig, os: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        >
                          <option value="Ubuntu 22.04 LTS">Ubuntu 22.04 LTS</option>
                          <option value="Ubuntu 20.04 LTS">Ubuntu 20.04 LTS</option>
                          <option value="CentOS 7.9">CentOS 7.9</option>
                          <option value="Rocky Linux 8">Rocky Linux 8</option>
                          <option value="Windows Server 2019">Windows Server 2019</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">配置 RAID 级别</label>
                        <select
                          value={installConfig.raid}
                          onChange={e => setInstallConfig({ ...installConfig, raid: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        >
                          <option value="RAID 0">RAID 0 (高性能/无冗余)</option>
                          <option value="RAID 1">RAID 1 (镜像/高可靠)</option>
                          <option value="RAID 5">RAID 5 (均衡)</option>
                          <option value="RAID 10">RAID 10 (高性能/高可靠)</option>
                          <option value="Pass-Through">Pass-Through (直通模式)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start">
                    <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mr-3 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-amber-800 dark:text-amber-200">
                      注意：安装操作系统和配置RAID将会清除磁盘上的所有数据。请确保重要数据已备份。此操作不可逆。
                    </p>
                  </div>
                </div>

                <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3 bg-gray-50 dark:bg-gray-800">
                  <button onClick={() => setIsInstallModalOpen(false)} className="px-5 py-2 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg transition-colors">取消</button>
                  <button onClick={handleInstallSubmit} className="px-5 py-2 bg-purple-600 text-white hover:bg-purple-700 rounded-lg shadow-lg shadow-purple-200 dark:shadow-none transition-colors flex items-center">
                    <HardDrive className="h-4 w-4 mr-2" />
                    开始安装与配置
                  </button>
                </div>
              </div>
            </div>
          )
        }

        {/* 裸金属详情监控 Modal */}
        {
          isDetailModalOpen && selectedServer && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl flex flex-col overflow-hidden">
                <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-750">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${selectedServer.health === 'normal' ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'}`}>
                      <Activity className={`h-6 w-6 ${selectedServer.health === 'normal' ? 'text-green-600' : 'text-red-600'}`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{selectedServer.name} - 详细监控</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">BMC IP: {selectedServer.bmcIp} | Model: {selectedServer.model}</p>
                    </div>
                  </div>
                  <button onClick={() => setIsDetailModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                    <XCircle className="h-6 w-6" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50 dark:bg-gray-900/50">
                  {/* 关键指标概览 */}
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-500">CPU 使用率</span>
                        <Cpu className="h-4 w-4 text-blue-500" />
                      </div>
                      <div className="flex items-end space-x-2">
                        <span className="text-2xl font-bold text-gray-900 dark:text-white">{selectedServer.cpuUsage}%</span>
                        <span className="text-sm text-gray-400 mb-1">48 Cores</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mt-3">
                        <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${selectedServer.cpuUsage}%` }}></div>
                      </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-500">内存使用率</span>
                        <Database className="h-4 w-4 text-purple-500" />
                      </div>
                      <div className="flex items-end space-x-2">
                        <span className="text-2xl font-bold text-gray-900 dark:text-white">{selectedServer.memUsage}%</span>
                        <span className="text-sm text-gray-400 mb-1">512 GB</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mt-3">
                        <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${selectedServer.memUsage}%` }}></div>
                      </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-500">CPU 温度</span>
                        <Thermometer className="h-4 w-4 text-red-500" />
                      </div>
                      <div className="flex items-end space-x-2">
                        <span className="text-2xl font-bold text-gray-900 dark:text-white">{selectedServer.cpuTemp}°C</span>
                        <span className="text-sm text-gray-400 mb-1">Normal</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mt-3">
                        <div className={`h-1.5 rounded-full ${selectedServer.cpuTemp > 80 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${(selectedServer.cpuTemp / 100) * 100}%` }}></div>
                      </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-500">风扇转速</span>
                        <RefreshCw className="h-4 w-4 text-cyan-500" />
                      </div>
                      <div className="flex items-end space-x-2">
                        <span className="text-2xl font-bold text-gray-900 dark:text-white">6500</span>
                        <span className="text-sm text-gray-400 mb-1">RPM</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mt-3">
                        <div className="bg-cyan-500 h-1.5 rounded-full" style={{ width: '60%' }}></div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* 硬件信息列表 */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
                      <h4 className="font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                        <Server className="h-4 w-4 mr-2 text-gray-500" />
                        硬件组件状态
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-300 text-sm">Mainboard (主板)</span>
                          <span className="flex items-center text-green-600 dark:text-green-400 text-sm"><CheckCircle className="h-3 w-3 mr-1" /> 正常</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-300 text-sm">PSU 1 (电源1)</span>
                          <span className="flex items-center text-green-600 dark:text-green-400 text-sm"><CheckCircle className="h-3 w-3 mr-1" /> 正常 (230W)</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-300 text-sm">PSU 2 (电源2)</span>
                          <span className="flex items-center text-green-600 dark:text-green-400 text-sm"><CheckCircle className="h-3 w-3 mr-1" /> 正常 (210W)</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-300 text-sm">NIC (网卡)</span>
                          <span className="flex items-center text-green-600 dark:text-green-400 text-sm"><CheckCircle className="h-3 w-3 mr-1" /> Link Up (10Gbps)</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <span className="text-gray-600 dark:text-gray-300 text-sm">RAID Controller</span>
                          <span className="flex items-center text-green-600 dark:text-green-400 text-sm"><CheckCircle className="h-3 w-3 mr-1" /> {selectedServer.raid} OK</span>
                        </div>
                      </div>
                    </div>

                    {/* 告警列表 */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5">
                      <h4 className="font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
                        <AlertTriangle className="h-4 w-4 mr-2 text-gray-500" />
                        硬件告警日志 (SEL)
                      </h4>
                      <div className="space-y-3 h-64 overflow-y-auto pr-2">
                        {selectedServer.health !== 'normal' ? (
                          <div className="flex flex-col p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-lg">
                            <div className="flex justify-between mb-1">
                              <span className="text-xs font-bold text-red-600 dark:text-red-400">Critical Error</span>
                              <span className="text-xs text-gray-400">2025-10-27 14:22:01</span>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300">DIMM_B1 ECC Error Correctable threshold exceeded.</p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full text-gray-400">
                            <CheckCircle className="h-8 w-8 mb-2 opacity-20" />
                            <p className="text-sm">暂无硬件告警</p>
                          </div>
                        )}

                        {/* 模拟历史日志 */}
                        <div className="flex flex-col p-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg">
                          <div className="flex justify-between mb-1">
                            <span className="text-xs font-bold text-green-600 dark:text-green-400">Info</span>
                            <span className="text-xs text-gray-400">2025-10-26 09:00:15</span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">System Chassis Intrusion detected - Clear.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        }
      </div >
    </div >
  );
}