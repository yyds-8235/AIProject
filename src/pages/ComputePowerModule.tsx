import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import {
  Cpu, Database, Zap, Server, Plus, Search,
  Filter, MoreVertical, Play, PauseCircle,
  Settings, Menu, User, Bell, HelpCircle, Moon, Sun,
  ChevronRight, HardDrive, DollarSign, Calendar, LogOut, Clock,
  BarChart2, Loader2, X, ChevronLeft, Activity
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '@/contexts/authContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import '@/style/Layout.css';
import '@/style/ComputePowerModule.css';

// 模拟数据
const computeInstancesData = [
  { id: 1, name: "dl-training-001", type: "在线训练", status: "运行中", gpuCount: 4, cpuModel: 'Intel Xeon Platinum 8358 (32C)', memory: "64GB", storage: "1TB", startTime: "2025-12-28 09:30", cost: "¥128.50/天" },
  { id: 2, name: "model-infer-002", type: "在线推理", status: "运行中", gpuCount: 2, cpuModel: 'Intel Xeon Gold 6248R (24C)', memory: "32GB", storage: "500GB", startTime: "2025-12-29 14:15", cost: "¥64.25/天" },
  { id: 3, name: "dev-env-003", type: "开发环境", status: "已停止", gpuCount: 1, cpuModel: 'AMD EPYC 7763 (64C)', memory: "16GB", storage: "200GB", startTime: "2025-12-27 16:45", cost: "¥32.10/天" },
  { id: 4, name: "test-env-004", type: "测试环境", status: "运行中", gpuCount: 1, cpuModel: 'Intel Xeon Silver 4210R (10C)', memory: "16GB", storage: "100GB", startTime: "2025-12-30 10:20", cost: "¥32.10/天" },
  { id: 5, name: "dl-training-005", type: "在线训练", status: "运行中", gpuCount: 8, cpuModel: 'AMD EPYC 7763 (64C)', memory: "128GB", storage: "2TB", startTime: "2025-12-29 11:05", cost: "¥256.80/天" }
];

const gpuUsageData = [
  { name: 'GPU 01', usage: 75 },
  { name: 'GPU 02', usage: 42 },
  { name: 'GPU 03', usage: 88 },
  { name: 'GPU 04', usage: 31 },
  { name: 'GPU 05', usage: 63 },
  { name: 'GPU 06', usage: 91 },
  { name: 'GPU 07', usage: 25 },
  { name: 'GPU 08', usage: 54 }
];

export default function ComputePowerModule() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedInstance, setSelectedInstance] = useState<number | null>(null);
  const [instances, setInstances] = useState(computeInstancesData);
  const [loadingInstanceId, setLoadingInstanceId] = useState<number | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const totalPages = Math.ceil(instances.length / itemsPerPage);
  const currentInstances = instances.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Create Modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newInstance, setNewInstance] = useState({
    name: '',
    type: '在线训练',
    cpuModel: 'Intel Xeon Platinum 8358 (32C)',
    gpuCount: 1,
    memory: '16GB',
    storage: '100GB'
  });

  const [resourceInfo, setResourceInfo] = useState<{
    totalCpu: string;
    usedCpu: string;
    totalMemory: string;
    usedMemory: string;
    totalHdd: string;
    usedHdd: string;
  } | null>(null);

  useEffect(() => {
    const fetchResourceInfo = async () => {
      try {
        const username = user?.account || 'zhangsan';
        const res = await fetch(`/api/user/info?username=${username}`);
        const data = await res.json();
        if (data.code === 200) {
          setResourceInfo(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch resource info", error);
      }
    };
    fetchResourceInfo();
  }, [user]);

  const handleCreateInstance = () => {
    const id = Math.max(...instances.map(i => i.id)) + 1;
    const now = new Date();
    const startTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    // Simple cost calculation simulation
    const costMap: Record<number, string> = {
      1: '¥32.10/天',
      2: '¥64.25/天',
      4: '¥128.50/天',
      8: '¥256.80/天'
    };
    const cost = costMap[newInstance.gpuCount] || '¥32.10/天';

    const createdInstance = {
      id,
      name: newInstance.name || `new-instance-${id}`,
      type: newInstance.type,
      status: '运行中',
      cpuModel: newInstance.cpuModel,
      gpuCount: newInstance.gpuCount,
      memory: newInstance.memory,
      storage: newInstance.storage,
      startTime,
      cost
    };

    setInstances([...instances, createdInstance]);
    setIsCreateModalOpen(false);
    setNewInstance({
      name: '',
      type: '在线训练',
      cpuModel: 'Intel Xeon Platinum 8358 (32C)',
      gpuCount: 1,
      memory: '16GB',
      storage: '100GB'
    });
  };

  const handleToggleStatus = (id: number) => {
    if (loadingInstanceId) return;
    setLoadingInstanceId(id);

    // Simulate API call
    setTimeout(() => {
      setInstances(prev => prev.map(instance => {
        if (instance.id === id) {
          return {
            ...instance,
            status: instance.status === "运行中" ? "已停止" : "运行中"
          };
        }
        return instance;
      }));
      setLoadingInstanceId(null);
    }, 1500);
  };

  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayRole = user?.role === 'admin' ? '系统管理员' : '普通用户';
  const displayName = user?.account || '未登录';

  // 获取状态样式
  const getStatusClass = (status: string) => {
    if (status === "运行中") return "status-green-bg";
    if (status === "已停止") return "status-gray-bg";
    return "status-yellow-bg";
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
                className="layout-sidebar-link layout-sidebar-link-active"
              >
                <Cpu className="h-5 w-5 mr-3" />
                {sidebarOpen && <span>算力调度</span>}
              </Link>
            </li>
            <li>
              <Link
                to="/resource-monitoring"
                className="layout-sidebar-link layout-sidebar-link-inactive"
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
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">算力调度模块</h2>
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
        <main className="computepower-main">
          <div className="computepower-content-wrapper">
            {/* 标题和操作按钮 */}
            <div className="computepower-header-section">
              <div>
                <h3 className="computepower-title">算力实例管理</h3>
                <p className="computepower-subtitle">
                  管理和监控您的算力实例，支持弹性扩容和生命周期管理
                </p>
              </div>
              <div className="computepower-header-actions">
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="computepower-create-btn"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  <span>创建实例</span>
                </button>
              </div>
            </div>

            {/* 资源概览卡片 */}
            <div className="computepower-stats-grid">
              <div className="computepower-stat-card">
                <div className="computepower-stat-header">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">总GPU卡数</p>
                    <h3 className="computepower-stat-value">{resourceInfo ? resourceInfo.totalCpu : '64'}</h3>
                  </div>
                  <div className="computepower-stat-icon-wrapper bg-blue-100 dark:bg-blue-900">
                    <Cpu className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
                <div className="computepower-stat-progress-bg">
                  <div className="computepower-stat-progress-fill bg-blue-600" style={{ width: resourceInfo ? `${(Number(resourceInfo.usedCpu) / Number(resourceInfo.totalCpu)) * 100}%` : '68%' }}></div>
                </div>
                <div className="computepower-stat-footer">
                  <span className="computepower-stat-text">已使用: {resourceInfo ? resourceInfo.usedCpu : '44'}卡</span>
                  <span className="computepower-stat-text-highlight text-blue-600 dark:text-blue-400">
                    可用: {resourceInfo ? Number(resourceInfo.totalCpu) - Number(resourceInfo.usedCpu) : '20'}卡
                  </span>
                </div>
              </div>

              <div className="computepower-stat-card">
                <div className="computepower-stat-header">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">总内存</p>
                    <h3 className="computepower-stat-value">{resourceInfo ? resourceInfo.totalMemory + 'GB' : '1.28TB'}</h3>
                  </div>
                  <div className="computepower-stat-icon-wrapper bg-green-100 dark:bg-green-900">
                    <Database className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <div className="computepower-stat-progress-bg">
                  <div className="computepower-stat-progress-fill bg-green-600" style={{ width: resourceInfo ? `${(Number(resourceInfo.usedMemory) / Number(resourceInfo.totalMemory)) * 100}%` : '45%' }}></div>
                </div>
                <div className="computepower-stat-footer">
                  <span className="computepower-stat-text">已使用: {resourceInfo ? resourceInfo.usedMemory + 'GB' : '576GB'}</span>
                  <span className="computepower-stat-text-highlight text-green-600 dark:text-green-400">
                    可用: {resourceInfo ? Number(resourceInfo.totalMemory) - Number(resourceInfo.usedMemory) + 'GB' : '704GB'}
                  </span>
                </div>
              </div>

              <div className="computepower-stat-card">
                <div className="computepower-stat-header">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">总存储</p>
                    <h3 className="computepower-stat-value">{resourceInfo ? resourceInfo.totalHdd + 'TB' : '100TB'}</h3>
                  </div>
                  <div className="computepower-stat-icon-wrapper bg-purple-100 dark:bg-purple-900">
                    <HardDrive className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                </div>
                <div className="computepower-stat-progress-bg">
                  <div className="computepower-stat-progress-fill bg-purple-600" style={{ width: resourceInfo ? `${(Number(resourceInfo.usedHdd) / Number(resourceInfo.totalHdd)) * 100}%` : '72%' }}></div>
                </div>
                <div className="computepower-stat-footer">
                  <span className="computepower-stat-text">已使用: {resourceInfo ? resourceInfo.usedHdd + 'TB' : '72TB'}</span>
                  <span className="computepower-stat-text-highlight text-purple-600 dark:text-purple-400">
                    可用: {resourceInfo ? Number(resourceInfo.totalHdd) - Number(resourceInfo.usedHdd) + 'TB' : '28TB'}
                  </span>
                </div>
              </div>

              <div className="computepower-stat-card">
                <div className="computepower-stat-header">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">总运行实例</p>
                    <h3 className="computepower-stat-value">28</h3>
                  </div>
                  <div className="computepower-stat-icon-wrapper bg-amber-100 dark:bg-amber-900">
                    <Server className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <div className="flex items-center mr-4">
                    <span className="w-3 h-3 rounded-full bg-green-500 inline-block mr-1"></span>
                    <span className="text-xs text-gray-700 dark:text-gray-300">运行中: 23</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-3 h-3 rounded-full bg-gray-500 inline-block mr-1"></span>
                    <span className="text-xs text-gray-700 dark:text-gray-300">已停止: 5</span>
                  </div>
                </div>
              </div>
            </div>

            {/* GPU使用情况图表 */}
            <div className="computepower-chart-card">
              <div className="computepower-chart-header">
                <h3 className="computepower-chart-title">GPU使用情况</h3>
                <div className="computepower-chart-actions-group">
                  <button className="computepower-chart-action-btn">
                    实时
                  </button>
                  <button className="computepower-chart-action-btn-active">
                    今日
                  </button>
                  <button className="computepower-chart-action-btn">
                    本周
                  </button>
                </div>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={gpuUsageData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
                    <XAxis dataKey="name" stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                    <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} />
                    <Tooltip />
                    <Bar dataKey="usage" name="使用率 (%)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 实例列表 */}
            <div className="computepower-table-card">
              <div className="computepower-table-header">
                <div className="computepower-table-header-content">
                  <h3 className="computepower-table-title">算力实例列表</h3>
                </div>
              </div>

              <div className="computepower-table-container">
                <table className="computepower-table">
                  <thead className="computepower-thead">
                    <tr>
                      <th scope="col" className="computepower-th">
                        实例名称
                      </th>
                      <th scope="col" className="computepower-th">
                        类型
                      </th>
                      <th scope="col" className="computepower-th">
                        状态
                      </th>
                      <th scope="col" className="computepower-th">
                        CPU型号
                      </th>
                      <th scope="col" className="computepower-th">
                        GPU数量
                      </th>
                      <th scope="col" className="computepower-th">
                        显存
                      </th>
                      <th scope="col" className="computepower-th">
                        存储
                      </th>
                      <th scope="col" className="computepower-th">
                        启动时间
                      </th>
                      {/* <th scope="col" className="computepower-th">
                        费用
                      </th> */}
                      <th scope="col" className="computepower-th text-right">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="computepower-tbody">
                    {currentInstances.map((instance) => (
                      <tr key={instance.id} className="computepower-tr">
                        <td className="computepower-td">
                          <div className="flex items-center">
                            <Server className="h-5 w-5 text-blue-500 mr-3" />
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{instance.name}</div>
                          </div>
                        </td>
                        <td className="computepower-td">
                          <span className="text-sm text-gray-900 dark:text-white">{instance.type}</span>
                        </td>
                        <td className="computepower-td">
                          <span className={`computepower-status-badge ${getStatusClass(instance.status)}`}>
                            {instance.status}
                          </span>
                        </td>
                        <td className="computepower-td">
                          <div className="flex items-center">
                            <span className="text-sm text-gray-900 dark:text-white">{instance.cpuModel}</span>
                          </div>
                        </td>
                        <td className="computepower-td">
                          <div className="flex items-center">
                            <Cpu className="h-4 w-4 text-purple-500 mr-2" />
                            <span className="text-sm text-gray-900 dark:text-white">{instance.gpuCount}卡</span>
                          </div>
                        </td>
                        <td className="computepower-td">
                          <div className="flex items-center">
                            <Database className="h-4 w-4 text-green-500 mr-2" />
                            <span className="text-sm text-gray-900 dark:text-white">{instance.memory}</span>
                          </div>
                        </td>
                        <td className="computepower-td">
                          <div className="flex items-center">
                            <HardDrive className="h-4 w-4 text-amber-500 mr-2" />
                            <span className="text-sm text-gray-900 dark:text-white">{instance.storage}</span>
                          </div>
                        </td>
                        <td className="computepower-td">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 text-gray-500 mr-2" />
                            <span className="text-sm text-gray-900 dark:text-white">{instance.startTime}</span>
                          </div>
                        </td>
                        {/* <td className="computepower-td">
                          <div className="flex items-center">
                            <span className="text-sm text-gray-900 dark:text-white">{instance.cost}</span>
                          </div>
                        </td> */}
                        <td className="computepower-td text-right text-sm font-medium">
                          <div className="computepower-action-btn-group">
                            {loadingInstanceId === instance.id ? (
                              <button className="computepower-action-icon-btn text-blue-500 cursor-not-allowed" disabled>
                                <Loader2 className="h-5 w-5 animate-spin" />
                              </button>
                            ) : instance.status === "运行中" ? (
                              <button
                                onClick={() => handleToggleStatus(instance.id)}
                                className="computepower-action-icon-btn hover:text-red-500 dark:hover:text-red-400"
                              >
                                <PauseCircle className="h-5 w-5" />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleToggleStatus(instance.id)}
                                className="computepower-action-icon-btn hover:text-green-500 dark:hover:text-green-400"
                              >
                                <Play className="h-5 w-5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="computepower-pagination-footer">
                <div className="computepower-pagination-content">
                  <div className="computepower-pagination-text">
                    显示 {Math.min((currentPage - 1) * itemsPerPage + 1, instances.length)} 到 {Math.min(currentPage * itemsPerPage, instances.length)} 条，共 {instances.length} 条
                  </div>
                  <div className="computepower-pagination-controls">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`computepower-pagination-btn ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={currentPage === page ? "computepower-pagination-btn-active" : "computepower-pagination-btn"}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={`computepower-pagination-btn ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 快速操作卡片 */}
            {/* <div className="computepower-services-card">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">算力服务类型</h3>
              <div className="computepower-services-grid">
                <div className="computepower-service-item">
                  <div className="computepower-service-header">
                    <h4 className="computepower-service-title">按卡时计费</h4>
                    <Clock className="h-5 w-5 text-green-500" />
                  </div>
                  <p className="computepower-service-desc">
                    灵活计费，按需使用，适合短期或不确定时长的任务
                  </p>
                  <div className="computepower-service-footer">
                    <span className="computepower-price">¥3.20/卡时</span>
                    <button className="computepower-detail-link">
                      了解详情 <ChevronRight className="h-4 w-4 ml-1" />
                    </button>
                  </div>
                </div>

                <div className="computepower-service-item-recommended">
                  <div className="computepower-service-header">
                    <div className="flex items-center">
                      <h4 className="computepower-service-title">包日套餐</h4>
                      <span className="computepower-recommend-badge">推荐</span>
                    </div>
                    <Clock className="h-5 w-5 text-green-500" />
                  </div>
                  <p className="computepower-service-desc">
                    按天计费，性价比高，适合需要稳定运行一天以上的任务
                  </p>
                  <div className="computepower-service-footer">
                    <div>
                      <span className="computepower-price">¥64.25/卡天</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 line-through ml-2">¥76.80</span>
                    </div>
                    <button className="computepower-detail-link">
                      了解详情 <ChevronRight className="h-4 w-4 ml-1" />
                    </button>
                  </div>
                </div>

                <div className="computepower-service-item">
                  <div className="computepower-service-header">
                    <h4 className="computepower-service-title">包周包月</h4>
                    <Clock className="h-5 w-5 text-green-500" />
                  </div>
                  <p className="computepower-service-desc">
                    长期使用最优惠，适合持续开发和训练场景
                  </p>
                  <div className="computepower-service-footer">
                    <span className="computepower-price">低至¥51.40/卡天</span>
                    <button className="computepower-detail-link">
                      了解详情 <ChevronRight className="h-4 w-4 ml-1" />
                    </button>
                  </div>
                </div>
              </div>
            </div> */}
          </div>
        </main>
      </div>

      {/* 创建实例模态框 */}
      {
        isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
              <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">创建算力实例</h3>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">实例名称</label>
                  <input
                    type="text"
                    value={newInstance.name}
                    onChange={(e) => setNewInstance({ ...newInstance, name: e.target.value })}
                    placeholder="请输入实例名称"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">实例类型</label>
                  <select
                    value={newInstance.type}
                    onChange={(e) => setNewInstance({ ...newInstance, type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option>在线训练</option>
                    <option>在线推理</option>
                    <option>开发环境</option>
                    <option>测试环境</option>
                  </select>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">CPU型号</label>
                    <select
                      value={newInstance.cpuModel}
                      onChange={(e) => setNewInstance({ ...newInstance, cpuModel: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option>Intel Xeon Platinum 8358 (32C)</option>
                      <option>Intel Xeon Gold 6248R (24C)</option>
                      <option>Intel Xeon Silver 4210R (10C)</option>
                      <option>AMD EPYC 7763 (64C)</option>
                      <option>AMD EPYC 7543 (32C)</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">GPU数量</label>
                    <select
                      value={newInstance.gpuCount}
                      onChange={(e) => setNewInstance({ ...newInstance, gpuCount: Number(e.target.value) })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value={1}>1卡</option>
                      <option value={2}>2卡</option>
                      <option value={4}>4卡</option>
                      <option value={8}>8卡</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">显存</label>
                    <select
                      value={newInstance.memory}
                      onChange={(e) => setNewInstance({ ...newInstance, memory: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option>16GB</option>
                      <option>32GB</option>
                      <option>64GB</option>
                      <option>128GB</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">存储空间</label>
                  <select
                    value={newInstance.storage}
                    onChange={(e) => setNewInstance({ ...newInstance, storage: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option>100GB</option>
                    <option>200GB</option>
                    <option>500GB</option>
                    <option>1TB</option>
                    <option>2TB</option>
                  </select>
                </div>
              </div>
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleCreateInstance}
                  className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors shadow-md"
                >
                  确定创建
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}