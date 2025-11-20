"use client";
import { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";
import { CheckCircle, Clock, TrendingUp, Zap, LogOut, Moon, Sun, Plus, Search, Trash2, Calendar, AlertCircle } from "lucide-react";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

export default function TaskHubApp() {
  const [user, setUser] = useState(null);
  const [showLanding, setShowLanding] = useState(true);
  const [loginMode, setLoginMode] = useState(true);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState("Tasks");
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [taskPriority, setTaskPriority] = useState("Medium");
  const [taskDue, setTaskDue] = useState("");
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("taskhub_user") || "null");
    if (savedUser) {
      setUser(savedUser);
      setShowLanding(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const savedTasks = JSON.parse(localStorage.getItem(`tasks_${user.email}`)) || [];
    setTasks(savedTasks);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    localStorage.setItem(`tasks_${user.email}`, JSON.stringify(tasks));
  }, [tasks, user]);

  const handleAuth = () => {
    if (!formData.email || !formData.password || (!loginMode && !formData.name)) {
      setMessage("Please fill all fields");
      return;
    }
    const newUser = { name: formData.name || formData.email.split("@")[0], email: formData.email };
    setUser(newUser);
    localStorage.setItem("taskhub_user", JSON.stringify(newUser));
    setShowLanding(false);
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    const updatedTasks = [
      ...tasks,
      { id: Date.now(), title: newTask, priority: taskPriority, due: taskDue, status: "Pending" },
    ];
    setTasks(updatedTasks);
    setNewTask(""); setTaskPriority("Medium"); setTaskDue("");
    setMessage("Task added successfully!");
    setTimeout(() => setMessage(""), 2000);
  };

  const deleteTask = (id) => setTasks(tasks.filter(t => t.id !== id));
  const toggleStatus = (id) => setTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === "Pending" ? "Completed" : "Pending" } : t));

  const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const taskCompletionData = {
    labels: ["Completed", "Pending"],
    datasets: [{ label: "Tasks", data: [tasks.filter(t => t.status==="Completed").length, tasks.filter(t => t.status==="Pending").length], backgroundColor: ["#10b981", "#8b5cf6"] }],
  };

  const priorityData = {
    labels: ["High", "Medium", "Low"],
    datasets: [{ label: "Priority", data: [tasks.filter(t => t.priority==="High").length, tasks.filter(t => t.priority==="Medium").length, tasks.filter(t => t.priority==="Low").length], backgroundColor: ["#ef4444", "#f59e0b", "#06b6d4"] }],
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("taskhub_user");
    setShowLanding(true);
  };

  if (showLanding) {
    return (
      <div className={darkMode ? "dark" : ""}>
        <div className="min-h-screen bg-gradient-to-br from-violet-950 via-purple-900 to-fuchsia-950 dark:from-slate-950 dark:via-purple-950 dark:to-slate-900 text-white relative overflow-hidden">
          {/* Animated Background */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute w-96 h-96 bg-purple-500/30 rounded-full blur-3xl top-0 -left-48 animate-pulse"></div>
            <div className="absolute w-96 h-96 bg-fuchsia-500/30 rounded-full blur-3xl bottom-0 -right-48 animate-pulse delay-1000"></div>
            <div className="absolute w-96 h-96 bg-violet-500/20 rounded-full blur-3xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse delay-500"></div>
          </div>

          {/* Navigation */}
          <nav className="relative z-10 flex justify-between items-center p-6 backdrop-blur-sm">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center transform rotate-12 hover:rotate-0 transition-transform duration-300">
                <Zap className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-violet-200 to-fuchsia-200 bg-clip-text text-transparent">TaskHub</span>
            </div>
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-all duration-300">
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </nav>

          {/* Hero Section */}
          <div className="relative z-10 max-w-6xl mx-auto px-6 py-20">
            <div className="text-center space-y-8 mb-16">
              <h1 className="text-6xl md:text-7xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-violet-200 via-fuchsia-200 to-pink-200 bg-clip-text text-transparent animate-pulse">
                  Supercharge
                </span>
                <br />
                <span className="text-white">Your Productivity</span>
              </h1>
              <p className="text-xl text-purple-200 max-w-2xl mx-auto">
                Experience task management reimagined with stunning analytics, intelligent prioritization, and a beautiful interface that adapts to you.
              </p>
            </div>

            {/* Auth Card */}
            <div className="max-w-md mx-auto backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl transform hover:scale-105 transition-transform duration-300">
              <div className="flex space-x-2 mb-6">
                <button
                  onClick={() => setLoginMode(true)}
                  className={`flex-1 py-3 rounded-xl font-semibold transition-all duration-300 ${loginMode ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg" : "text-purple-200 hover:bg-white/10"}`}
                >
                  Login
                </button>
                <button
                  onClick={() => setLoginMode(false)}
                  className={`flex-1 py-3 rounded-xl font-semibold transition-all duration-300 ${!loginMode ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg" : "text-purple-200 hover:bg-white/10"}`}
                >
                  Sign Up
                </button>
              </div>

              <div className="space-y-4">
                {!loginMode && (
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-300"
                  />
                )}
                <input
                  type="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-300"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                  className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-300"
                />
                {message && <p className="text-red-300 text-sm">{message}</p>}
                <button
                  onClick={handleAuth}
                  className="w-full py-4 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-xl font-semibold hover:shadow-2xl hover:shadow-violet-500/50 transform hover:-translate-y-1 transition-all duration-300"
                >
                  {loginMode ? "Enter TaskHub" : "Create Account"}
                </button>
              </div>
            </div>

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-6 mt-20">
              {[
                { icon: <CheckCircle className="w-8 h-8" />, title: "Smart Tasks", desc: "Organize with intelligent prioritization" },
                { icon: <TrendingUp className="w-8 h-8" />, title: "Visual Analytics", desc: "Beautiful charts track your progress" },
                { icon: <Clock className="w-8 h-8" />, title: "Time Tracking", desc: "Never miss a deadline again" }
              ].map((feat, i) => (
                <div key={i} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transform hover:-translate-y-2 transition-all duration-300">
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center mb-4">
                    {feat.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feat.title}</h3>
                  <p className="text-purple-200">{feat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="flex min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white">
        {/* Sidebar */}
        <aside className="w-64 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-r border-gray-200 dark:border-slate-800 flex-shrink-0 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-violet-500/5 to-fuchsia-500/5"></div>
          
          <div className="relative z-10 p-6 flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center transform rotate-12">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">TaskHub</span>
          </div>

          <nav className="relative z-10 mt-10 px-3 space-y-2">
            {[
              { name: "Tasks", icon: <CheckCircle className="w-5 h-5" /> },
              { name: "Analytics", icon: <TrendingUp className="w-5 h-5" /> },
              { name: "Profile", icon: <AlertCircle className="w-5 h-5" /> },
            ].map(tab => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  activeTab === tab.name
                    ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/50"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800"
                }`}
              >
                {tab.icon}
                <span className="font-medium">{tab.name}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 overflow-y-auto">
          {/* Top Bar */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">{activeTab}</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome back, {user?.name}!</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 hover:shadow-lg transition-all duration-300"
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 hover:shadow-lg transition-all duration-300"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Tasks Tab */}
          {activeTab === "Tasks" && (
            <div className="space-y-6">
              {/* Task Input */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-lg border border-gray-200 dark:border-slate-800">
                <div className="flex flex-col md:flex-row gap-3">
                  <input
                    type="text"
                    placeholder="What needs to be done?"
                    value={newTask}
                    onChange={e => setNewTask(e.target.value)}
                    className="flex-1 p-4 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-300"
                  />
                  <select
                    value={taskPriority}
                    onChange={e => setTaskPriority(e.target.value)}
                    className="px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-300"
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                  <input
                    type="date"
                    value={taskDue}
                    onChange={e => setTaskDue(e.target.value)}
                    className="px-4 py-2 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-300"
                  />
                  <button
                    onClick={addTask}
                    className="flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white rounded-xl hover:shadow-lg hover:shadow-violet-500/50 transition-all duration-300"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-300"
                />
              </div>

              {message && (
                <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-green-600 dark:text-green-400">
                  {message}
                </div>
              )}

              {/* Task Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTasks.map(task => (
                  <div
                    key={task.id}
                    className={`p-5 rounded-2xl border transform hover:-translate-y-1 transition-all duration-300 ${
                      task.status === "Completed"
                        ? "bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800"
                        : "bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 hover:shadow-xl"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <button
                        onClick={() => toggleStatus(task.id)}
                        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-300 ${
                          task.status === "Completed"
                            ? "bg-green-500 border-green-500"
                            : "border-gray-300 dark:border-slate-600 hover:border-violet-500"
                        }`}
                      >
                        {task.status === "Completed" && <CheckCircle className="w-4 h-4 text-white" />}
                      </button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={task.title}
                      onChange={e => setTasks(tasks.map(t => t.id === task.id ? {...t, title: e.target.value} : t))}
                      className={`w-full bg-transparent font-medium mb-3 focus:outline-none ${task.status === "Completed" ? "line-through text-gray-400" : ""}`}
                    />
                    <div className="flex items-center justify-between text-sm">
                      <span className={`px-3 py-1 rounded-full ${
                        task.priority === "High" ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" :
                        task.priority === "Medium" ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400" :
                        "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                      }`}>
                        {task.priority}
                      </span>
                      {task.due && (
                        <span className="flex items-center space-x-1 text-gray-500 dark:text-gray-400">
                          <Calendar className="w-4 h-4" />
                          <span>{task.due}</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === "Analytics" && (
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-800">
                <h2 className="text-xl font-semibold mb-6 flex items-center space-x-2">
                  <TrendingUp className="w-6 h-6 text-violet-500" />
                  <span>Task Completion</span>
                </h2>
                <Bar data={taskCompletionData} />
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-800">
                <h2 className="text-xl font-semibold mb-6 flex items-center space-x-2">
                  <AlertCircle className="w-6 h-6 text-fuchsia-500" />
                  <span>Priority Distribution</span>
                </h2>
                <Pie data={priorityData} />
              </div>
            </div>
          )}

          {/* Profile Tab */}
          {activeTab === "Profile" && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-slate-800">
                <div className="flex items-center space-x-6 mb-8">
                  <div className="w-24 h-24 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl flex items-center justify-center text-3xl font-bold text-white">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{user?.name}</h2>
                    <p className="text-gray-500 dark:text-gray-400">{user?.email}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-violet-50 dark:bg-violet-900/20 rounded-xl text-center">
                    <div className="text-2xl font-bold text-violet-600 dark:text-violet-400">{tasks.length}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Tasks</div>
                  </div>
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl text-center">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">{tasks.filter(t => t.status === "Completed").length}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
                  </div>
                  <div className="p-4 bg-fuchsia-50 dark:bg-fuchsia-900/20 rounded-xl text-center">
                    <div className="text-2xl font-bold text-fuchsia-600 dark:text-fuchsia-400">{tasks.filter(t => t.status === "Pending").length}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Pending</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}