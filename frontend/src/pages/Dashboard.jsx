import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client'; // 📡 Import Socket Client
import API from '../api';
import TaskCard from '../components/TaskCard';

// Initialize the WebSocket connection to your backend port
const socket = io('http://localhost:5000');

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const navigate = useNavigate();

  // 1. Fetch initial tasks on component mount
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await API.get('/tasks');
        setTasks(res.data);
      } catch (err) {
        console.error('Error fetching tasks:', err);
      }
    };

    fetchTasks();
  }, []);

 // 2. Listen for Real-Time WebSocket events from Backend
useEffect(() => {
  // When a task is created by any session, append it to the view
  socket.on('task_created', (newTask) => {
    setTasks((prevTasks) => {
      // 🛑 CRITICAL CHECK: If the task ID is already in our local state, skip adding it!
      const isDuplicate = prevTasks.some((task) => task.id === newTask.id);
      if (isDuplicate) {
        return prevTasks; 
      }
      return [newTask, ...prevTasks];
    });
  });

  // Keep your other socket listeners exactly the same...
  socket.on('task_updated', (updatedTask) => {
    setTasks((prevTasks) =>
      prevTasks.map((t) => (t.id === updatedTask.id ? updatedTask : t))
    );
  });

  socket.on('task_deleted', (deletedId) => {
    setTasks((prevTasks) => prevTasks.filter((t) => t.id !== Number(deletedId) && t.id !== deletedId));
  });

  return () => {
    socket.off('task_created');
    socket.off('task_updated');
    socket.off('task_deleted');
  };
}, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const res = await API.post('/tasks', {
        title,
        description,
        priority,
        due_date: dueDate || null,
      });
      // Optimistically update local state
      setTasks((prev) => [res.data, ...prev]);
      
      // Reset form states
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
    } catch (err) {
      console.error('Error creating task:', err);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await API.put(`/tasks/${id}`, { status: newStatus });
      setTasks((prev) => prev.map(task => task.id === id ? res.data : task));
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter(task => task.id !== id));
    } catch (err) {
      console.error('Error deleting task:', err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  // Group columns neatly
  const columns = ['todo', 'in_progress', 'done'];
  const columnTitles = { todo: '📥 To Do', in_progress: '⚡ In Progress', done: '✅ Done' };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Top Navigation Bar */}
      <nav className="flex items-center justify-between bg-white px-6 py-4 shadow-sm md:px-12">
        <h1 className="text-xl font-bold text-gray-800">🌌 Astrévo Task Space</h1>
        <button onClick={handleLogout} className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-200 transition">
          Log Out
        </button>
      </nav>

      <div className="mx-auto max-w-7xl px-4 mt-8 md:px-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Task Creation Panel */}
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100 h-fit lg:sticky lg:top-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Launch New Task</h3>
          <form onSubmit={handleCreateTask} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase">Task Title</label>
              <input type="text" required placeholder="What needs doing?" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase">Description</label>
              <textarea placeholder="Add optional details..." rows="3" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase">Priority</label>
              <select className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm bg-white" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase">Due Date</label>
              <input type="date" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <button type="submit" className="w-full rounded-lg bg-blue-600 py-2.5 text-white font-semibold text-sm hover:bg-blue-700 shadow-sm transition">
              Add Task
            </button>
          </form>
        </div>

        {/* Right Side: Kanban Status Board Grid */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
          {columns.map((colName) => (
            <div key={colName} className="rounded-2xl bg-gray-100/70 p-4 min-h-[400px]">
              <h3 className="font-bold text-gray-700 border-b border-gray-200 pb-2 mb-4">
                {columnTitles[colName]} 
                <span className="ml-2 rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-600">
                  {tasks.filter(t => t.status === colName).length}
                </span>
              </h3>
              <div className="space-y-4">
                {tasks
                  .filter((task) => task.status === colName)
                  .map((task) => (
                    <TaskCard 
                      key={task.id} 
                      task={task} 
                      onUpdateStatus={handleUpdateStatus} 
                      onDelete={handleDeleteTask} 
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}