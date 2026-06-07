export default function TaskCard({ task, onUpdateStatus, onDelete }) {
  const priorityColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800'
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <h4 className="font-semibold text-gray-900">{task.title}</h4>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
      </div>
      
      <p className="mt-2 text-sm text-gray-600 line-clamp-3">{task.description}</p>
      
      {task.due_date && (
        <p className="mt-3 text-xs text-gray-400">
          Due: {new Date(task.due_date).toLocaleDateString()}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        {/* Status Cycle Button */}
        <select
          value={task.status}
          onChange={(e) => onUpdateStatus(task.id, e.target.value)}
          className="rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        {/* Delete Action */}
        <button
          onClick={() => onDelete(task.id)}
          className="text-xs font-medium text-red-600 hover:text-red-800 transition"
        >
          Delete
        </button>
      </div>
    </div>
  );
}