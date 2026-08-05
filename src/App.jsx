import React, { useState, useEffect } from 'react';

const glassEffect = { backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.08)' };
const styles = {
  container: { display: 'flex', height: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)', color: 'white', fontFamily: 'sans-serif' },
  sidebar: { width: '280px', background: 'rgba(30, 41, 59, 0.4)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', ...glassEffect },
  main: { flex: 1, padding: '2rem', display: 'flex', flexDirection: 'column', overflowY: 'hidden' },
  board: { display: 'flex', gap: '1.5rem', flex: 1, marginTop: '1.5rem', overflowX: 'auto', alignItems: 'stretch' },
  columnBase: { flex: '0 0 320px', background: 'rgba(30, 41, 59, 0.25)', border: '2px solid transparent', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', transition: 'all 0.3s ease', ...glassEffect },
  columnHighlight: { borderColor: '#a855f7', background: 'rgba(168, 85, 247, 0.15)', boxShadow: '0 0 20px rgba(168, 85, 247, 0.2)' },
  columnBody: { flex: 1, overflowY: 'auto', overflowX: 'hidden', minHeight: 0, marginTop: '0.5rem', paddingRight: '4px', paddingBottom: '40px' },
  cardOuter: { background: 'rgba(51, 65, 85, 0.6)', borderRadius: '8px', cursor: 'grab', overflow: 'hidden', position: 'relative', transition: 'all 0.2s ease', marginBottom: '0.5rem', ...glassEffect },
  cardHover: { transform: 'translateY(-4px)', boxShadow: '0 8px 15px rgba(0, 0, 0, 0.5)', borderColor: '#a855f7' },
  cardDragging: { opacity: '0.5', transform: 'rotate(3deg)', boxShadow: '0 10px 20px rgba(168, 85, 247, 0.3)', borderColor: '#a855f7' },
  cardInner: { padding: '0.75rem 1rem 1rem 1rem' },
  dropIndicator: { height: '3px', background: '#a855f7', borderRadius: '2px', marginBottom: '0.5rem', boxShadow: '0 0 8px rgba(168, 85, 247, 0.6)' },
  input: { padding: '0.5rem', borderRadius: '6px', border: '1px solid #475569', background: 'rgba(15, 23, 42, 0.8)', color: 'white', width: '100%', boxSizing: 'border-box' },
  button: { padding: '0.5rem 1rem', background: '#a855f7', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  btnDanger: { padding: '0.3rem 0.6rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' },
  btnGhost: { padding: '0.3rem 0.6rem', background: '#475569', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modalContent: { background: 'rgba(30, 41, 59, 0.95)', padding: '2rem', borderRadius: '12px', width: '500px', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 4px 20px rgba(0,0,0,0.5)', ...glassEffect },
  commentBox: { background: 'rgba(15, 23, 42, 0.6)', padding: '0.75rem', borderRadius: '6px', marginTop: '0.5rem', borderLeft: '3px solid #a855f7' },
  progressContainer: { width: '100%', height: '8px', background: 'rgba(51, 65, 85, 0.6)', borderRadius: '4px', marginTop: '1rem', overflow: 'hidden' },
  progressFill: { height: '100%', background: 'linear-gradient(90deg, #a855f7, #6366f1)', borderRadius: '4px', transition: 'width 0.5s ease-in-out' },
  priorityBtn: { padding: '0.4rem 0.8rem', border: '2px solid transparent', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.75rem', background: 'rgba(15, 23, 42, 0.8)', transition: 'all 0.2s' }
};

const priorityConfig = {
  High: { color: '#ef4444', label: '🔴 Alta', gradient: 'linear-gradient(90deg, #ef4444, #dc2626)' },
  Medium: { color: '#f59e0b', label: '🟡 Media', gradient: 'linear-gradient(90deg, #f59e0b, #d97706)' },
  Low: { color: '#22c55e', label: '🟢 Baja', gradient: 'linear-gradient(90deg, #22c55e, #16a34a)' }
};

const columns = ['To Do', 'In Progress', 'Review', 'Done'];
const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const fetchHeaders = { 'Content-Type': 'application/json' };

const formatDate = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const getWeekDays = () => {
  const days = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const today = new Date();
  const currentDay = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1));
  return Array.from({length: 7}, (_, i) => {
    const dateObj = new Date(monday);
    dateObj.setDate(monday.getDate() + i);
    const dateStr = formatDate(dateObj);
    return { label: days[i], dateStr, dayNum: dateObj.getDate(), isToday: dateStr === formatDate(new Date()) };
  });
};

function TaskModal({ task, onClose, onUpdate, onDelete, onRefresh }) {
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDesc, setEditDesc] = useState(task.description || '');
  const [editPriority, setEditPriority] = useState(task.priority || 'Medium');
  const [commentText, setCommentText] = useState('');
  const [commentDate, setCommentDate] = useState(new Date().toISOString().split('T')[0]);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editCommentText, setEditCommentText] = useState('');
  const [commentError, setCommentError] = useState('');

  const handleSaveEdit = async () => {
    const res = await fetch(`${BASE_URL}/tasks/${task.id}`, {
      method: 'PUT', headers: fetchHeaders,
      body: JSON.stringify({ title: editTitle, description: editDesc, priority: editPriority })
    });
    if (res.ok) { const updated = await res.json(); onUpdate(updated); }
  };

  const handleDelete = async () => {
    const res = await fetch(`${BASE_URL}/tasks/${task.id}`, { method: 'DELETE', headers: fetchHeaders });
    if (res.ok) { onDelete(task.id); onClose(); }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentError('');
    try {
      const res = await fetch(`${BASE_URL}/tasks/${task.id}/comments`, {
        method: 'POST', headers: fetchHeaders,
        body: JSON.stringify({ text: commentText, date: commentDate })
      });
      if (res.ok) {
        setCommentText('');
        onRefresh();
      } else {
        const errData = await res.json().catch(() => ({}));
        setCommentError(`Error al guardar avance (${res.status}): ${errData.error || 'Desconocido'}`);
      }
    } catch (err) {
      setCommentError('Error de conexión. ¿Está el servidor activo?');
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const res = await fetch(`${BASE_URL}/comments/${commentId}`, { method: 'DELETE', headers: fetchHeaders });
      if (res.ok) { onRefresh(); }
      else { setCommentError('Error al eliminar avance'); }
    } catch (err) {
      setCommentError('Error de conexión al eliminar avance');
    }
  };

  const handleSaveEditComment = async (commentId) => {
    if (!editCommentText.trim()) return;
    try {
      const res = await fetch(`${BASE_URL}/comments/${commentId}`, {
        method: 'PUT', headers: fetchHeaders,
        body: JSON.stringify({ text: editCommentText })
      });
      if (res.ok) {
        setEditingCommentId(null);
        onRefresh();
      } else {
        setCommentError('Error al editar avance');
      }
    } catch (err) {
      setCommentError('Error de conexión al editar avance');
    }
  };

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
          <h3 style={{margin: 0}}>Editar Tarea</h3>
          <button onClick={onClose} style={{background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.5rem'}}>✖</button>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem'}}>
          <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} style={styles.input} />
          <textarea rows="5" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Añadir descripción..." style={{ ...styles.input, resize: 'vertical', minHeight: '100px' }} />
          <div style={{display: 'flex', gap: '0.5rem', alignItems: 'center'}}>
            <span style={{fontSize: '0.8rem', color: '#94a3b8'}}>Prioridad:</span>
            {Object.entries(priorityConfig).map(([key, val]) => (
              <button key={key} onClick={() => setEditPriority(key)} style={{...styles.priorityBtn, borderColor: editPriority === key ? val.color : 'transparent', color: val.color}}>{val.label}</button>
            ))}
          </div>
          <div style={{display: 'flex', gap: '1rem'}}>
            <button onClick={handleSaveEdit} style={styles.button}>💾 Guardar</button>
            <button onClick={handleDelete} style={styles.btnDanger}>🗑 Eliminar</button>
          </div>
        </div>

        <hr style={{borderColor: '#475569', margin: '1rem 0'}}/>
        <h4>📜 Historial de Avances</h4>

        {commentError && (
          <div style={{background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', padding: '0.5rem', borderRadius: '6px', marginBottom: '0.5rem', fontSize: '0.8rem', color: '#fca5a5'}}>
            ⚠️ {commentError}
          </div>
        )}

        <div style={{marginBottom: '1rem'}}>
          {(task.comments || []).map(c => (
            <div key={c.id} style={styles.commentBox}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem'}}>
                <div style={{fontSize: '0.8rem', color: '#a855f7', fontWeight: 'bold'}}>📅 {c.date}</div>
                <div style={{display: 'flex', gap: '4px'}}>
                  <button onClick={() => { setEditingCommentId(c.id); setEditCommentText(c.text); }} style={{...styles.btnGhost, padding: '2px 6px', fontSize: '0.65rem'}}>✏️</button>
                  <button onClick={() => handleDeleteComment(c.id)} style={{...styles.btnDanger, padding: '2px 6px', fontSize: '0.65rem'}}>🗑</button>
                </div>
              </div>
              {editingCommentId === c.id ? (
                <div style={{display: 'flex', gap: '0.5rem', marginTop: '0.25rem'}}>
                  <textarea value={editCommentText} onChange={(e) => setEditCommentText(e.target.value)} style={{...styles.input, minHeight: '40px', flex: 1}} />
                  <button onClick={() => handleSaveEditComment(c.id)} style={{...styles.button, padding: '0.2rem 0.5rem', fontSize: '0.7rem'}}>💾</button>
                </div>
              ) : (
                <div style={{fontSize: '0.9rem', color: '#e2e8f0', wordBreak: 'break-word'}}>{c.text}</div>
              )}
            </div>
          ))}
          {(task.comments || []).length === 0 && <p style={{color: '#64748b', fontSize: '0.9rem'}}>Sin avances.</p>}
        </div>

        <form onSubmit={handleAddComment} style={{display: 'flex', gap: '0.5rem', alignItems: 'center'}}>
          <input type="date" value={commentDate} onChange={(e) => setCommentDate(e.target.value)} style={{ ...styles.input, width: '150px', flex: 'none' }} />
          <input type="text" value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Escribe un avance..." style={{ ...styles.input, flex: 1 }} />
          <button type="submit" style={styles.button}>+ Avance</button>
        </form>
      </div>
    </div>
  );
}

function TaskCard({ task, onDragStart, onDragEnd, onOpenModal, isDraggingGlobal, onDragOverItem, isDragOverItem }) {
  const [isHovering, setIsHovering] = useState(false);
  let currentOuterStyle = styles.cardOuter;
  if (isDraggingGlobal) currentOuterStyle = { ...currentOuterStyle, ...styles.cardDragging };
  else if (isHovering) currentOuterStyle = { ...currentOuterStyle, ...styles.cardHover };
  const prioGradient = priorityConfig[task.priority]?.gradient || priorityConfig.Medium.gradient;
  const prioColor = priorityConfig[task.priority]?.color || '#64748b';
  return (
    <div onDragOver={(e) => { e.preventDefault(); onDragOverItem(task.id); }}>
      {isDragOverItem && <div style={styles.dropIndicator}></div>}
      <div style={currentOuterStyle} draggable onDragStart={(e) => onDragStart(e, task.id)} onDragEnd={onDragEnd} onMouseEnter={() => setIsHovering(true)} onMouseLeave={() => setIsHovering(false)}>
        <div style={{ height: '6px', background: prioGradient }}></div>
        <div style={styles.cardInner}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1}}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: prioColor, boxShadow: `0 0 6px ${prioColor}` }}></div>
              <strong style={{flex: 1, fontSize: '0.95rem'}}>{task.title}</strong>
            </div>
            <button onClick={() => onOpenModal(task)} style={styles.btnGhost}>✏️</button>
          </div>
          {task.description && <p style={{fontSize: '0.8rem', color: '#94a3b8', margin: '0.5rem 0 0 0', wordBreak: 'break-word', paddingLeft: '18px'}}>{task.description}</p>}
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', paddingLeft: '18px'}}>
            {task.dueDate && <div style={{ fontSize: '0.8rem', color: '#f43f5e' }}>📅 {task.dueDate}</div>}
            {(task.comments && task.comments.length > 0) && <div style={{ fontSize: '0.8rem', color: '#a855f7' }}>💬 {task.comments.length}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Column({ status, tasks, onDrop, onDragOver, onDragStart, onDragEnd, onOpenModal, draggedTaskId, isDragOver, dragOverItemId, onDragOverItem }) {
  const columnStyle = isDragOver ? { ...styles.columnBase, ...styles.columnHighlight } : styles.columnBase;
  return (
    <div style={columnStyle} onDragOver={(e) => onDragOver(e, status)} onDrop={(e) => onDrop(e, status)}>
      <h3 style={{borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem', margin: 0}}>{status} ({tasks.length})</h3>
      <div
        style={styles.columnBody}
        onDragOver={(e) => {
          if (e.target === e.currentTarget) {
            onDragOverItem(null);
          }
        }}
      >
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} onDragStart={onDragStart} onDragEnd={onDragEnd} onOpenModal={onOpenModal} isDraggingGlobal={draggedTaskId === task.id} onDragOverItem={onDragOverItem} isDragOverItem={dragOverItemId === task.id} />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState(null);
  const [filterDate, setFilterDate] = useState(null);
  const [dragOverItemId, setDragOverItemId] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Medium');
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const selectedTask = selectedTaskId ? tasks.find(t => t.id === selectedTaskId) || null : null;
  const weekDays = getWeekDays();

  const fetchTasks = () => {
    fetch(`${BASE_URL}/tasks`, { headers: fetchHeaders })
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setTasks(data); })
      .catch(err => console.error('Error fetching tasks:', err));
  };

  useEffect(() => { fetchTasks(); }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const res = await fetch(`${BASE_URL}/tasks`, { method: 'POST', headers: fetchHeaders, body: JSON.stringify({ title: newTaskTitle, dueDate: newTaskDate, priority: newTaskPriority }) });
    if (res.ok) {
      const newTask = await res.json();
      setTasks(prev => [...prev, newTask]);
      setNewTaskTitle('');
      setNewTaskDate('');
      setNewTaskPriority('Medium');
    }
  };

  const handleDragStart = (e, taskId) => { setDraggedTaskId(taskId); setDragOverItemId(null); };
  const handleDragOver = (e, status) => { e.preventDefault(); if (dragOverStatus !== status) setDragOverStatus(status); };
  const handleDragEnd = () => { setDraggedTaskId(null); setDragOverStatus(null); setDragOverItemId(null); };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    if (!draggedTaskId) return;
    let updatedTasks = [...tasks];
    const draggedTask = updatedTasks.find(t => t.id === draggedTaskId);
    if (!draggedTask) return;
    updatedTasks = updatedTasks.filter(t => t.id !== draggedTaskId);
    const columnTasks = updatedTasks.filter(t => t.status === targetStatus);
    const otherTasks = updatedTasks.filter(t => t.status !== targetStatus);
    let insertIndex = columnTasks.length;
    if (dragOverItemId) {
      const hoverIndex = columnTasks.findIndex(t => t.id === dragOverItemId);
      if (hoverIndex !== -1) insertIndex = hoverIndex;
    }
    const newDraggedTask = { ...draggedTask, status: targetStatus };
    columnTasks.splice(insertIndex, 0, newDraggedTask);
    const reorderPayload = columnTasks.map((t, index) => ({ id: t.id, status: targetStatus, order: index }));
    const finalTasks = [...otherTasks, ...columnTasks.map((t, i) => ({ ...t, order: i }))];
    setTasks(finalTasks);
    handleDragEnd();
    try {
      await fetch(`${BASE_URL}/tasks/reorder`, { method: 'PUT', headers: fetchHeaders, body: JSON.stringify({ tasks: reorderPayload }) });
    } catch (err) { fetchTasks(); }
  };

  const handleUpdateTask = (updatedTask) => setTasks(prev => prev.map(t => t.id === updatedTask.id ? { ...t, ...updatedTask, comments: t.comments } : t));
  const handleDeleteTask = (taskId) => setTasks(prev => prev.filter(t => t.id !== taskId));

  const filteredTasks = filterDate ? tasks.filter(t => t.dueDate === filterDate) : tasks;
  const totalFiltered = filteredTasks.length;
  const doneFiltered = filteredTasks.filter(t => t.status === 'Done').length;
  const progressPercent = totalFiltered === 0 ? 0 : Math.round((doneFiltered / totalFiltered) * 100);

  return (
    <>
      <style>{`::-webkit-scrollbar { width: 8px; height: 8px; } ::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.3); border-radius: 4px; } ::-webkit-scrollbar-thumb { background: #6366f1; border-radius: 4px; } ::-webkit-scrollbar-thumb:hover { background: #a855f7; }`}</style>
      <div style={styles.container}>
        <div style={styles.sidebar}>
          <h2 style={{ color: '#a855f7', margin: 0 }}>PMS Pro 🚀</h2>
          <p style={{fontSize: '0.9rem', color: '#94a3b8', marginTop: '0.5rem'}}>Gestión Agile</p>
          <div style={{marginTop: '2rem'}}>
            <h4 style={{margin: 0, marginBottom: '0.5rem', fontSize: '0.9rem', color: '#e2e8f0'}}>📅 Planificación Semanal</h4>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px'}}>
              {weekDays.map(day => {
                const hasTasks = tasks.some(t => t.dueDate === day.dateStr);
                const isSelected = filterDate === day.dateStr;
                return (
                  <div key={day.dateStr} onClick={() => setFilterDate(isSelected ? null : day.dateStr)} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '6px 2px', borderRadius: '8px', cursor: 'pointer', background: isSelected ? '#a855f7' : (day.isToday ? 'rgba(168, 85, 247, 0.2)' : 'rgba(15, 23, 42, 0.4)'), border: day.isToday && !isSelected ? '1px solid #a855f7' : 'none', transition: 'all 0.2s'}}>
                    <span style={{fontSize: '0.65rem', opacity: 0.7, fontWeight: 'bold'}}>{day.label}</span>
                    <span style={{fontSize: '0.9rem', fontWeight: 'bold'}}>{day.dayNum}</span>
                    {hasTasks && <div style={{width: '4px', height: '4px', borderRadius: '50%', background: isSelected ? 'white' : '#a855f7', marginTop: '2px'}}></div>}
                  </div>
                );
              })}
            </div>
            {filterDate && <button onClick={() => setFilterDate(null)} style={{marginTop: '0.5rem', width: '100%', padding: '0.4rem', background: 'rgba(51, 65, 85, 0.5)', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem'}}>✖ Limpiar filtro</button>}
          </div>
          <div style={{marginTop: '2rem', fontSize: '0.8rem', color: '#64748b', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem'}}>
            <p>Mostrando: {totalFiltered} tareas</p>
            <p>Completadas: {doneFiltered}</p>
          </div>
        </div>
        <div style={styles.main}>
          <h2 style={{marginTop: 0, marginBottom: '1rem'}}>Tablero de Tareas</h2>
          <div style={{marginBottom: '1rem'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.25rem'}}>
              <span>Progreso {filterDate ? '(Filtrado)' : 'General'}</span>
              <span>{progressPercent}%</span>
            </div>
            <div style={styles.progressContainer}>
              <div style={{...styles.progressFill, width: `${progressPercent}%`}}></div>
            </div>
          </div>
          <form onSubmit={handleCreateTask} style={{ background: 'rgba(30, 41, 59, 0.4)', padding: '1rem', borderRadius: '8px', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', ...glassEffect }}>
            <input type="text" placeholder="¿Qué necesitas hacer?" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} style={{ ...styles.input, flex: 1, minWidth: '150px' }} />
            <input type="date" value={newTaskDate} onChange={(e) => setNewTaskDate(e.target.value)} style={{ ...styles.input, flex: '0 0 160px' }} />
            <div style={{display: 'flex', gap: '0.25rem'}}>
              {Object.entries(priorityConfig).map(([key, val]) => (
                <button type="button" key={key} onClick={() => setNewTaskPriority(key)} style={{...styles.priorityBtn, borderColor: newTaskPriority === key ? val.color : 'transparent', color: val.color}}>{val.label}</button>
              ))}
            </div>
            <button type="submit" style={styles.button}>+ Agregar</button>
          </form>
          <div style={styles.board}>
            {columns.map(status => (
              <Column key={status} status={status} tasks={filteredTasks.filter(t => t.status === status)} onDrop={handleDrop} onDragOver={handleDragOver} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onOpenModal={(task) => setSelectedTaskId(task.id)} draggedTaskId={draggedTaskId} isDragOver={dragOverStatus === status} dragOverItemId={dragOverItemId} onDragOverItem={(id) => setDragOverItemId(id)} />
            ))}
          </div>
        </div>
        {selectedTask && <TaskModal task={selectedTask} onClose={() => setSelectedTaskId(null)} onUpdate={handleUpdateTask} onDelete={handleDeleteTask} onRefresh={fetchTasks} />}
      </div>
    </>
  );
}
