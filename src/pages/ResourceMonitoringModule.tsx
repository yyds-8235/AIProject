import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import {
  Cpu, Database, Zap, Server, Search, Filter,
  MoreVertical, Settings, Menu, User, Bell, HelpCircle,
  Moon, Sun, AlertTriangle, HardDrive, Network, Thermometer,
  Activity, Power, CheckCircle, XCircle, RefreshCw, Download, ChevronRight, LogOut,
  BarChart2
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { useAuth } from '@/contexts/authContext';
import { useNavigate } from 'react-router-dom';
import '@/style/Layout.css';
import '@/style/ResourceMonitoringModule.css';

// 模拟数据
const serverListData = Array.from({ length: 25 }, (_, i) => ({
  id: i + 1,
  name: `server-${String(i + 1).padStart(2, '0')}`,
  ip: `192.168.1.${101 + i}`,
  status: i === 2 ? "警告" : i === 4 ? "故障" : "正常",
  cpuUsage: Math.floor(Math.random() * 100),
  memoryUsage: Math.floor(Math.random() * 100),
  diskUsage: Math.floor(Math.random() * 100),
  temperature: Math.floor(Math.random() * 40) + 30,
  uptime: `${Math.floor(Math.random() * 50)}天`
}));

const alertData = [
  { id: 1, type: "温度过高", server: "server-03", time: "5分钟前", level: "警告" },
  { id: 2, type: "磁盘使用率高", server: "server-01", time: "15分钟前", level: "警告" },
  { id: 3, type: "服务器离线", server: "server-05", time: "30分钟前", level: "错误" },
  { id: 4, type: "网络流量异常", server: "server-02", time: "2小时前", level: "警告" },
];

const performanceData = [
  { time: '00:00', cpu: 40, memory: 35, network: 20 },
  { time: '03:00', cpu: 25, memory: 30, network: 10 },
  { time: '06:00', cpu: 30, memory: 32, network: 15 },
  { time: '09:00', cpu: 65, memory: 58, network: 55 },
  { time: '12:00', cpu: 75, memory: 62, network: 65 },
  { time: '15:00', cpu: 70, memory: 60, network: 60 },
  { time: '18:00', cpu: 60, memory: 55, network: 50 },
  { time: '21:00', cpu: 45, memory: 45, network: 30 },
];

const initialStorageData = [
  { name: 'SSD存储池A', total: 100, used: 75 },
  { name: 'SSD存储池B', total: 100, used: 45 },
  { name: 'HDD存储池A', total: 500, used: 320 },
  { name: 'HDD存储池B', total: 500, used: 220 },
];

export default function ResourceMonitoringModule() {
  const { theme, toggleTheme } = useTheme();
  const [storageList, setStorageList] = useState(initialStorageData);
  const [isAddStorageOpen, setIsAddStorageOpen] = useState(false);
  const [newStorage, setNewStorage] = useState({ name: '', total: 100, used: 0 });

  const handleAddStorage = () => {
    if (newStorage.name) {
      setStorageList([...storageList, newStorage]);
      setIsAddStorageOpen(false);
      setNewStorage({ name: '', total: 100, used: 0 });
    }
  };
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const totalPages = Math.ceil(serverListData.length / itemsPerPage);

  const currentServers = serverListData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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
            <li>
              <Link
                to="/"
                className="layout-sidebar-link layout-sidebar-link-inactive"
              >
                <BarChart2 className="h-5 w-5 mr-3" />
                {sidebarOpen && <span>仪表盘</span>}
              </Link>
            </li>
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
            {/* 标题和操作按钮 */}
            <div className="resource-header-section">
              <div>
                <h3 className="resource-title">资源监控总览</h3>
                <p className="resource-subtitle">
                  实时监控所有服务器和存储资源的运行状态
                </p>
              </div>
            </div>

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
                    <div className="resource-alert-actions">
                      <button className="resource-alert-action-btn">
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 性能监控图表 */}
            <div className="resource-chart-card">
              <div className="resource-chart-header">
                <h3 className="resource-chart-title">集群性能监控</h3>
                <div className="resource-chart-actions-group">
                  <button className="resource-chart-action-btn">
                    今日
                  </button>
                  <button className="resource-chart-action-btn">
                    本周
                  </button>
                  <button className="resource-chart-action-btn">
                    本月
                  </button>
                </div>
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={performanceData}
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
                      {currentServers.map((server) => (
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
                      显示 {Math.min((currentPage - 1) * itemsPerPage + 1, serverListData.length)} 到 {Math.min(currentPage * itemsPerPage, serverListData.length)} 条，共 {serverListData.length} 条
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
                <div className="resource-storage-header">
                  <h3 className="resource-storage-title">
                    <HardDrive className="h-5 w-5 text-purple-500 mr-2" />
                    存储概览
                  </h3>
                </div>

                <div className="resource-storage-content">
                  {storageList.map((storage, index) => (
                    <div key={index} className="resource-storage-item">
                      <div className="resource-storage-item-header">
                        <h4 className="resource-storage-name">{storage.name}</h4>
                        <span className="resource-storage-value">{storage.used}TB / {storage.total}TB</span>
                      </div>
                      <div className="resource-storage-bar-bg">
                        <div className={`resource-storage-bar-fill ${getUsageClass((storage.used / storage.total) * 100)}`}
                          style={{ width: `${(storage.used / storage.total) * 100}%` }}></div>
                      </div>
                    </div>
                  ))}


                  <button
                    className="resource-storage-manage-btn"
                    onClick={() => setIsAddStorageOpen(true)}
                  >
                    管理存储资源
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Add Storage Modal */}
        {isAddStorageOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">添加存储资源</h3>
                <button onClick={() => setIsAddStorageOpen(false)} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">存储池名称</label>
                  <input
                    type="text"
                    value={newStorage.name}
                    onChange={e => setNewStorage({ ...newStorage, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="如: NVMe高速池"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">总容量 (TB)</label>
                  <input
                    type="number"
                    value={newStorage.total}
                    onChange={e => setNewStorage({ ...newStorage, total: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">已用容量 (TB)</label>
                  <input
                    type="number"
                    value={newStorage.used}
                    onChange={e => setNewStorage({ ...newStorage, used: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>
              </div>
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
                <button onClick={() => setIsAddStorageOpen(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">取消</button>
                <button onClick={handleAddStorage} className="px-4 py-2 bg-purple-600 text-white hover:bg-purple-700 rounded-lg">确认添加</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}