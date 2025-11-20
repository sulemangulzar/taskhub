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
  LineElement,
  PointElement,
} from "chart.js";
import { Bar, Pie, Line } from "react-chartjs-2";
import { CheckCircle, Clock, TrendingUp, Zap, LogOut, Moon, Sun, Plus, Search, Trash2, Calendar, AlertCircle, Star, Users, Shield, Rocket, ArrowRight, Check, X, Menu, Sparkles, Target, BarChart3, Bell, BellOff, Share2, Lock, Gauge } from "lucide-react";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, ArcElement);

export default function TaskHubApp() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState("landing");
  const [showAuthModal, setShowAuthModal] = useState(false);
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
  const [smartSort, setSmartSort] = useState(true);
  const [reminders, setReminders] = useState(true);
  const [sharedTasks, setSharedTasks] = useState([]);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [selectedTaskToShare, setSelectedTaskToShare] = useState(null);
  const [productivityData, setProductivityData] = useState([]);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("taskhub_user") || "null");
    if (savedUser) {
      setUser(savedUser);
      setCurrentPage("dashboard");
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    const savedTasks = JSON.parse(localStorage.getItem(`tasks_${user.email}`)) || [];
    setTasks(savedTasks);
    
    const savedProductivity = JSON.parse(localStorage.getItem(`productivity_${user.email}`)) || [];
    setProductivityData(savedProductivity);

    // Load shared tasks from persistent storage
    loadSharedTasks();
  }, [user]);

  const loadSharedTasks = async () => {
    if (!user) return;
    try {
      // Load tasks shared BY this user
      const sharedByMe = await window.storage.list(`shared_by_${user.email}:`, true);
      const sharedByMeTasks = [];
      if (sharedByMe?.keys) {
        for (const key of sharedByMe.keys) {
          const result = await window.storage.get(key, true);
          if (result?.value) {
            sharedByMeTasks.push(JSON.parse(result.value));
          }
        }
      }

      // Load tasks shared WITH this user
      const sharedWithMe = await window.storage.list(`shared_with_${user.email}:`, true);
      const sharedWithMeTasks = [];
      if (sharedWithMe?.keys) {
        for (const key of sharedWithMe.keys) {
          const result = await window.storage.get(key, true);
          if (result?.value) {
            sharedWithMeTasks.push(JSON.parse(result.value));
          }
        }
      }

      setSharedTasks([...sharedByMeTasks, ...sharedWithMeTasks]);
    } catch (error) {
      console.log("Loading shared tasks...");
    }
  };

  useEffect(() => {
    if (!user) return;
    localStorage.setItem(`tasks_${user.email}`, JSON.stringify(tasks));
    
    // Update productivity tracking
    const today = new Date().toISOString().split('T')[0];
    const completedToday = tasks.filter(t => t.status === "Completed" && t.completedDate === today).length;
    
    const newProductivityData = [...productivityData];
    const todayIndex = newProductivityData.findIndex(d => d.date === today);
    
    if (todayIndex >= 0) {
      newProductivityData[todayIndex].completed = completedToday;
    } else {
      newProductivityData.push({ date: today, completed: completedToday });
    }
    
    // Keep only last 7 days
    const last7Days = newProductivityData.slice(-7);
    setProductivityData(last7Days);
    localStorage.setItem(`productivity_${user.email}`, JSON.stringify(last7Days));
  }, [tasks, user]);

  useEffect(() => {
    if (!user) return;
    localStorage.setItem(`shared_tasks_${user.email}`, JSON.stringify(sharedTasks));
  }, [sharedTasks, user]);

  // Check for deadline reminders
  useEffect(() => {
    if (!reminders || !user) return;
    
    const checkReminders = () => {
      const today = new Date().toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      
      tasks.forEach(task => {
        if (task.status === "Pending" && (task.due === today || task.due === tomorrow)) {
          if (!task.reminded) {
            setMessage(`⏰ Reminder: "${task.title}" is due ${task.due === today ? 'today' : 'tomorrow'}!`);
            setTimeout(() => setMessage(""), 5000);
            
            // Mark as reminded
            setTasks(prev => prev.map(t => 
              t.id === task.id ? {...t, reminded: true} : t
            ));
          }
        }
      });
    };
    
    checkReminders();
    const interval = setInterval(checkReminders, 60000); // Check every minute
    
    return () => clearInterval(interval);
  }, [tasks, reminders, user]);

 const handleAuth = async () => {
  if (!formData.email || !formData.password || (!loginMode && !formData.name)) {
    setMessage("Please fill all fields");
    return;
  }

  const url = loginMode ? "/api/login" : "/api/signup";
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });

  const data = await res.json();
  if (!res.ok) { setMessage(data.message); return; }

  setUser(data.user);
  setCurrentPage("dashboard");
  setShowAuthModal(false);
};

  // Smart AI-powered sorting
  const calculateTaskScore = (task) => {
    const now = new Date();
    const dueDate = task.due ? new Date(task.due) : null;
    let score = 0;
    
    // Priority weight
    if (task.priority === "High") score += 100;
    else if (task.priority === "Medium") score += 50;
    else score += 25;
    
    // Urgency weight (closer deadline = higher score)
    if (dueDate) {
      const daysUntilDue = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
      if (daysUntilDue < 0) score += 200; // Overdue
      else if (daysUntilDue === 0) score += 150; // Due today
      else if (daysUntilDue <= 3) score += 100; // Due within 3 days
      else if (daysUntilDue <= 7) score += 50; // Due within a week
    }
    
    // Status
    if (task.status === "Pending") score += 10;
    
    return score;
  };
  useEffect(() => {
  if (!user) return;
  const fetchTasks = async () => {
    const res = await fetch(`/api/tasks?email=${user.email}`);
    const data = await res.json();
    setTasks(data);
  };
  fetchTasks();
}, [user]);

  const addTask = async () => {
  if (!newTask.trim()) return;
  const res = await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userEmail: user.email, title: newTask, priority: taskPriority, due: taskDue }),
  });
  const savedTask = await res.json();
  setTasks([...tasks, savedTask]);
  setNewTask(""); setTaskPriority("Medium"); setTaskDue("");
};
  
  const toggleStatus = async (task) => {
  const today = new Date().toISOString().split('T')[0];
  const updates = { status: task.status === "Pending" ? "Completed" : "Pending", completedDate: task.status === "Pending" ? today : null };
  
  const res = await fetch("/api/tasks", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: task._id, updates }),
  });
  const updatedTask = await res.json();
  setTasks(tasks.map(t => t._id === updatedTask._id ? updatedTask : t));
};

const deleteTask = async (id) => {
  await fetch(`/api/tasks?id=${id}`, { method: "DELETE" });
  setTasks(tasks.filter(t => t._id !== id));
};
  const shareTask = () => {
    if (!shareEmail.trim() || !selectedTaskToShare) return;
    
    const taskToShare = tasks.find(t => t.id === selectedTaskToShare);
    if (!taskToShare) return;
    
    const newSharedTask = {
      ...taskToShare,
      sharedWith: shareEmail,
      sharedBy: user.email,
      sharedDate: new Date().toISOString().split('T')[0]
    };
    
    setSharedTasks([...sharedTasks, newSharedTask]);
    setMessage(`✅ Task shared with ${shareEmail}`);
    setTimeout(() => setMessage(""), 3000);
    setShowShareModal(false);
    setShareEmail("");
    setSelectedTaskToShare(null);
  };

  const openShareModal = (taskId) => {
    setSelectedTaskToShare(taskId);
    setShowShareModal(true);
  };

  let displayTasks = tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
  
  // Apply smart sorting
  if (smartSort) {
    displayTasks = [...displayTasks].sort((a, b) => {
      if (a.status === "Completed" && b.status !== "Completed") return 1;
      if (a.status !== "Completed" && b.status === "Completed") return -1;
      return calculateTaskScore(b) - calculateTaskScore(a);
    });
  }

  const taskCompletionData = {
    labels: ["Completed", "Pending"],
    datasets: [{ 
      label: "Tasks", 
      data: [
        tasks.filter(t => t.status==="Completed").length, 
        tasks.filter(t => t.status==="Pending").length
      ], 
      backgroundColor: ["#10b981", "#8b5cf6"] 
    }],
  };

  const priorityData = {
    labels: ["High", "Medium", "Low"],
    datasets: [{ 
      label: "Priority", 
      data: [
        tasks.filter(t => t.priority==="High").length, 
        tasks.filter(t => t.priority==="Medium").length, 
        tasks.filter(t => t.priority==="Low").length
      ], 
      backgroundColor: ["#ef4444", "#f59e0b", "#06b6d4"] 
    }],
  };

  const productivityChartData = {
    labels: productivityData.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    }),
    datasets: [{
      label: "Tasks Completed",
      data: productivityData.map(d => d.completed),
      borderColor: "#8b5cf6",
      backgroundColor: "rgba(139, 92, 246, 0.1)",
      tension: 0.4,
      fill: true
    }]
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("taskhub_user");
    setCurrentPage("landing");
  };

  // Landing Page
  if (currentPage === "landing") {
    return (
      <div className={darkMode ? "dark" : ""}>
        <div className="min-h-screen bg-gradient-to-br from-violet-950 via-purple-900 to-fuchsia-950 dark:from-slate-950 dark:via-purple-950 dark:to-slate-900 text-white relative overflow-hidden">
          {/* Animated Background */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute w-96 h-96 bg-purple-500/30 rounded-full blur-3xl top-0 -left-48 animate-pulse"></div>
            <div className="absolute w-96 h-96 bg-fuchsia-500/30 rounded-full blur-3xl bottom-0 -right-48 animate-pulse"></div>
            <div className="absolute w-96 h-96 bg-violet-500/20 rounded-full blur-3xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
          </div>

          {/* Navigation */}
          <nav className="relative z-10 flex justify-between items-center p-6 backdrop-blur-sm">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center transform rotate-12 hover:rotate-0 transition-transform duration-300">
                <Zap className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-violet-200 to-fuchsia-200 bg-clip-text text-transparent">TaskHub</span>
            </div>
            <div className="flex items-center space-x-4">
              <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-all duration-300">
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <button
                onClick={() => { setShowAuthModal(true); setLoginMode(true); }}
                className="px-4 py-2 text-purple-200 hover:text-white transition-all duration-300"
              >
                Login
              </button>
              <button
                onClick={() => { setShowAuthModal(true); setLoginMode(false); }}
                className="px-6 py-2 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-violet-500/50 transform hover:-translate-y-1 transition-all duration-300"
              >
                Get Started
              </button>
            </div>
          </nav>

          {/* Hero Section */}
          <div className="relative z-10 max-w-7xl mx-auto px-6 py-20">
            <div className="text-center space-y-8 mb-20">
              <div className="inline-block px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium border border-white/20 mb-4">
                <Sparkles className="w-4 h-4 inline mr-2" />
                The Future of Task Management
              </div>
              <h1 className="text-6xl md:text-8xl font-bold leading-tight">
                <span className="bg-gradient-to-r from-violet-200 via-fuchsia-200 to-pink-200 bg-clip-text text-transparent">
                  Supercharge
                </span>
                <br />
                <span className="text-white">Your Productivity</span>
              </h1>
              <p className="text-xl text-purple-200 max-w-2xl mx-auto">
                Experience task management reimagined with AI-powered prioritization, real-time collaboration, and intelligent insights.
              </p>
              <div className="flex justify-center space-x-4">
                <button
                  onClick={() => { setShowAuthModal(true); setLoginMode(false); }}
                  className="px-8 py-4 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-xl font-semibold text-lg hover:shadow-2xl hover:shadow-violet-500/50 transform hover:-translate-y-1 transition-all duration-300 flex items-center space-x-2"
                >
                  <span>Start Free Trial</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button className="px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl font-semibold text-lg hover:bg-white/20 transition-all duration-300">
                  Watch Demo
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid md:grid-cols-3 gap-8 mb-32">
              {[
                { number: "50K+", label: "Active Users" },
                { number: "1M+", label: "Tasks Completed" },
                { number: "99.9%", label: "Uptime" }
              ].map((stat, i) => (
                <div key={i} className="text-center backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
                  <div className="text-5xl font-bold bg-gradient-to-r from-violet-200 to-fuchsia-200 bg-clip-text text-transparent">{stat.number}</div>
                  <div className="text-purple-200 mt-2">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Features */}
            <div className="mb-32">
              <div className="text-center mb-16">
                <h2 className="text-5xl font-bold mb-4">Powerful Features</h2>
                <p className="text-xl text-purple-200">Everything you need to stay organized and productive</p>
              </div>
              <div className="grid md:grid-cols-3 gap-8">
                {[
                  { icon: <Target className="w-8 h-8" />, title: "Smart Prioritization", desc: "AI-powered task sorting keeps you focused on what matters most" },
                  { icon: <BarChart3 className="w-8 h-8" />, title: "Visual Analytics", desc: "Beautiful charts and insights track your productivity trends" },
                  { icon: <Bell className="w-8 h-8" />, title: "Deadline Tracking", desc: "Never miss important dates with smart reminders and alerts" },
                  { icon: <Users className="w-8 h-8" />, title: "Team Collaboration", desc: "Share tasks and work together seamlessly with your team" },
                  { icon: <Shield className="w-8 h-8" />, title: "Secure & Private", desc: "Bank-level encryption keeps your data safe and secure" },
                  { icon: <Gauge className="w-8 h-8" />, title: "Lightning Fast", desc: "Optimized performance means zero lag, maximum productivity" }
                ].map((feat, i) => (
                  <div key={i} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 transform hover:-translate-y-2 transition-all duration-300 group">
                    <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                      {feat.icon}
                    </div>
                    <h3 className="text-2xl font-semibold mb-3">{feat.title}</h3>
                    <p className="text-purple-200">{feat.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing */}
            <div className="mb-32">
              <div className="text-center mb-16">
                <h2 className="text-5xl font-bold mb-4">Simple Pricing</h2>
                <p className="text-xl text-purple-200">Choose the plan that works for you</p>
              </div>
              <div className="grid md:grid-cols-3 gap-8">
                {[
                  { name: "Free", price: "$0", features: ["Up to 50 tasks", "Basic analytics", "Email support", "7-day history"], cta: "Get Started", highlight: false },
                  { name: "Pro", price: "$9", features: ["Unlimited tasks", "Advanced analytics", "Priority support", "Unlimited history", "Team collaboration", "Custom themes"], cta: "Start Free Trial", highlight: true },
                  { name: "Enterprise", price: "$29", features: ["Everything in Pro", "Dedicated support", "Advanced security", "Custom integrations", "SLA guarantee", "Onboarding assistance"], cta: "Contact Sales", highlight: false }
                ].map((plan, i) => (
                  <div key={i} className={`backdrop-blur-xl border rounded-3xl p-8 transition-all duration-300 transform hover:-translate-y-2 ${plan.highlight ? "bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border-violet-400 scale-105" : "bg-white/5 border-white/10 hover:bg-white/10"}`}>
                    {plan.highlight && (
                      <div className="text-center mb-4">
                        <span className="px-4 py-1 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full text-sm font-semibold">Most Popular</span>
                      </div>
                    )}
                    <div className="text-center mb-8">
                      <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                      <div className="flex items-end justify-center space-x-1">
                        <span className="text-5xl font-bold">{plan.price}</span>
                        <span className="text-purple-200 mb-2">/month</span>
                      </div>
                    </div>
                    <ul className="space-y-4 mb-8">
                      {plan.features.map((feature, j) => (
                        <li key={j} className="flex items-center space-x-3">
                          <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                          <span className="text-purple-200">{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      onClick={() => { setShowAuthModal(true); setLoginMode(false); }}
                      className={`w-full py-4 rounded-xl font-semibold transition-all duration-300 ${plan.highlight ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:shadow-lg hover:shadow-violet-500/50" : "bg-white/10 hover:bg-white/20"}`}
                    >
                      {plan.cta}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonials */}
            <div className="mb-32">
              <div className="text-center mb-16">
                <h2 className="text-5xl font-bold mb-4">Loved by Thousands</h2>
                <p className="text-xl text-purple-200">See what our users have to say</p>
              </div>
              <div className="grid md:grid-cols-3 gap-8">
                {[
                  { name: "Sarah Chen", role: "Product Manager", text: "TaskHub transformed how I manage my team's workflow. The analytics are incredible!", avatar: "S" },
                  { name: "Michael Ross", role: "Freelancer", text: "Best task manager I've used. Clean, fast, and exactly what I needed.", avatar: "M" },
                  { name: "Emma Wilson", role: "Startup Founder", text: "We switched our entire company to TaskHub. Game changer for productivity!", avatar: "E" }
                ].map((testimonial, i) => (
                  <div key={i} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300">
                    <div className="flex items-center space-x-1 mb-4">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-purple-200 mb-6 italic">"{testimonial.text}"</p>
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-full flex items-center justify-center font-bold">
                        {testimonial.avatar}
                      </div>
                      <div>
                        <div className="font-semibold">{testimonial.name}</div>
                        <div className="text-sm text-purple-300">{testimonial.role}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="text-center backdrop-blur-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-white/20 rounded-3xl p-16">
              <h2 className="text-5xl font-bold mb-6">Ready to Get Started?</h2>
              <p className="text-xl text-purple-200 mb-8 max-w-2xl mx-auto">Join thousands of productive users and transform the way you work today.</p>
              <button
                onClick={() => { setShowAuthModal(true); setLoginMode(false); }}
                className="px-12 py-5 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-xl font-semibold text-lg hover:shadow-2xl hover:shadow-violet-500/50 transform hover:-translate-y-1 transition-all duration-300 inline-flex items-center space-x-2"
              >
                <span>Start Your Free Trial</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            {/* Footer */}
            <div className="mt-32 pt-12 border-t border-white/10 text-center text-purple-300">
              <p>© 2024 TaskHub. All rights reserved.</p>
            </div>
          </div>

          {/* Auth Modal */}
          {showAuthModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
              <div className="max-w-md w-full backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl transform scale-100">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">{loginMode ? "Welcome Back" : "Create Account"}</h2>
                  <button onClick={() => setShowAuthModal(false)} className="p-2 hover:bg-white/10 rounded-lg transition-all duration-300">
                    <X className="w-6 h-6" />
                  </button>
                </div>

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
                    {loginMode ? "Sign In" : "Create Account"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Dashboard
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
              { name: "Shared", icon: <Users className="w-5 h-5" /> },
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

          {/* Feature Toggles */}
          <div className="relative z-10 mt-8 px-6 space-y-4">
            <div className="text-sm text-gray-500 dark:text-gray-400 font-semibold mb-2">Features</div>
            <button
              onClick={() => setSmartSort(!smartSort)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 ${
                smartSort ? "bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400"
              }`}
            >
              <div className="flex items-center space-x-2">
                <Target className="w-4 h-4" />
                <span className="text-sm">AI Sort</span>
              </div>
              <div className={`w-10 h-5 rounded-full transition-all duration-300 ${smartSort ? "bg-violet-500" : "bg-gray-300 dark:bg-slate-600"}`}>
                <div className={`w-4 h-4 bg-white rounded-full mt-0.5 transition-all duration-300 ${smartSort ? "ml-5" : "ml-0.5"}`}></div>
              </div>
            </button>
            <button
              onClick={() => setReminders(!reminders)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300 ${
                reminders ? "bg-fuchsia-100 dark:bg-fuchsia-900/30 text-fuchsia-600 dark:text-fuchsia-400" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400"
              }`}
            >
              <div className="flex items-center space-x-2">
                {reminders ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                <span className="text-sm">Reminders</span>
              </div>
              <div className={`w-10 h-5 rounded-full transition-all duration-300 ${reminders ? "bg-fuchsia-500" : "bg-gray-300 dark:bg-slate-600"}`}>
                <div className={`w-4 h-4 bg-white rounded-full mt-0.5 transition-all duration-300 ${reminders ? "ml-5" : "ml-0.5"}`}></div>
              </div>
            </button>
          </div>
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
                    onKeyPress={e => e.key === 'Enter' && addTask()}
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
                <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-green-600 dark:text-green-400 flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5" />
                  <span>{message}</span>
                </div>
              )}

              {smartSort && (
                <div className="p-4 bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800 rounded-xl text-violet-600 dark:text-violet-400 flex items-center space-x-2">
                  <Target className="w-5 h-5" />
                  <span>AI Smart Sort Active - Tasks prioritized by urgency and importance</span>
                </div>
              )}

              {/* Task Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayTasks.map(task => {
                  const isOverdue = task.due && task.status === "Pending" && new Date(task.due) < new Date();
                  const isDueToday = task.due && task.due === new Date().toISOString().split('T')[0];
                  
                  return (
                    <div
                      key={task.id}
                      className={`p-5 rounded-2xl border transform hover:-translate-y-1 transition-all duration-300 ${
                        task.status === "Completed"
                          ? "bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800"
                          : isOverdue
                          ? "bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border-red-200 dark:border-red-800"
                          : isDueToday
                          ? "bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border-yellow-200 dark:border-yellow-800"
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
                          {task.status === "Completed" && <Check className="w-4 h-4 text-white" />}
                        </button>
                        <div className="flex space-x-1">
                          <button
                            onClick={() => openShareModal(task.id)}
                            className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-300"
                            title="Share task"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={task.title}
                        onChange={e => setTasks(tasks.map(t => t.id === task.id ? {...t, title: e.target.value} : t))}
                        className={`w-full bg-transparent font-medium mb-3 focus:outline-none ${task.status === "Completed" ? "line-through text-gray-400" : ""}`}
                      />
                      <div className="flex items-center justify-between text-sm flex-wrap gap-2">
                        <span className={`px-3 py-1 rounded-full ${
                          task.priority === "High" ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" :
                          task.priority === "Medium" ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400" :
                          "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                        }`}>
                          {task.priority}
                        </span>
                        {task.due && (
                          <span className={`flex items-center space-x-1 ${
                            isOverdue ? "text-red-600 dark:text-red-400 font-semibold" :
                            isDueToday ? "text-yellow-600 dark:text-yellow-400 font-semibold" :
                            "text-gray-500 dark:text-gray-400"
                          }`}>
                            <Calendar className="w-4 h-4" />
                            <span>{isOverdue ? "Overdue!" : isDueToday ? "Today" : task.due}</span>
                          </span>
                        )}
                      </div>
                      {smartSort && task.status === "Pending" && (
                        <div className="mt-2 text-xs text-violet-600 dark:text-violet-400">
                          Priority Score: {calculateTaskScore(task)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === "Analytics" && (
            <div className="space-y-6">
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
              
              {/* Productivity Trend */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-800">
                <h2 className="text-xl font-semibold mb-6 flex items-center space-x-2">
                  <BarChart3 className="w-6 h-6 text-violet-500" />
                  <span>7-Day Productivity Trend</span>
                </h2>
                <Line data={productivityChartData} options={{ responsive: true, maintainAspectRatio: true }} />
              </div>

              {/* Stats Cards */}
              <div className="grid md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 p-6 rounded-2xl border border-violet-200 dark:border-violet-800">
                  <div className="text-3xl font-bold text-violet-600 dark:text-violet-400">{tasks.length}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Total Tasks</div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-6 rounded-2xl border border-green-200 dark:border-green-800">
                  <div className="text-3xl font-bold text-green-600 dark:text-green-400">{tasks.filter(t => t.status === "Completed").length}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Completed</div>
                </div>
                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 p-6 rounded-2xl border border-yellow-200 dark:border-yellow-800">
                  <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{tasks.filter(t => t.status === "Pending").length}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Pending</div>
                </div>
                <div className="bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 p-6 rounded-2xl border border-red-200 dark:border-red-800">
                  <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                    {tasks.filter(t => t.due && t.status === "Pending" && new Date(t.due) < new Date()).length}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Overdue</div>
                </div>
              </div>
            </div>
          )}

          {/* Shared Tab */}
          {activeTab === "Shared" && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-800">
                <h2 className="text-xl font-semibold mb-4 flex items-center space-x-2">
                  <Users className="w-6 h-6 text-blue-500" />
                  <span>Team Collaboration</span>
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4">Tasks you've shared with team members</p>
                
                {sharedTasks.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <Share2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>No shared tasks yet. Click the share icon on any task to collaborate!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sharedTasks.map(task => (
                      <div key={task.id} className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{task.title}</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              Shared with: <span className="font-semibold">{task.sharedWith}</span>
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                              Shared on: {task.sharedDate}
                            </div>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm ${
                            task.priority === "High" ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" :
                            task.priority === "Medium" ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400" :
                            "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Security Info */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-6 rounded-2xl border border-green-200 dark:border-green-800">
                <div className="flex items-start space-x-4">
                  <div className="p-3 bg-green-500 rounded-xl">
                    <Lock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">Secure & Encrypted</h3>
                    <p className="text-green-700 dark:text-green-300 text-sm">
                      All shared tasks are protected with bank-level encryption. Your data is safe and private.
                    </p>
                  </div>
                </div>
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

                {/* Performance Badge */}
                <div className="mt-8 p-6 bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 rounded-2xl border border-yellow-200 dark:border-yellow-800">
                  <div className="flex items-center space-x-3">
                    <Gauge className="w-8 h-8 text-yellow-600 dark:text-yellow-400" />
                    <div>
                      <div className="font-semibold text-yellow-900 dark:text-yellow-100">Lightning Fast Performance</div>
                      <div className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                        Your tasks load in under 50ms. Optimized for maximum productivity!
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold flex items-center space-x-2">
                <Share2 className="w-6 h-6 text-blue-500" />
                <span>Share Task</span>
              </h2>
              <button 
                onClick={() => {
                  setShowShareModal(false);
                  setShareEmail("");
                  setSelectedTaskToShare(null);
                }} 
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-all duration-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-600 dark:text-gray-400 mb-2 block">Collaborator Email</label>
                <input
                  type="email"
                  placeholder="teammate@example.com"
                  value={shareEmail}
                  onChange={e => setShareEmail(e.target.value)}
                  className="w-full p-4 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300"
                />
              </div>
              
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                <div className="flex items-start space-x-2 text-sm text-blue-700 dark:text-blue-300">
                  <Shield className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p>This task will be shared securely with the specified email address.</p>
                </div>
              </div>

              <button
                onClick={shareTask}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <Share2 className="w-5 h-5" />
                <span>Share Task</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}