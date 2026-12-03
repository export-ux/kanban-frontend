import React, { useState, useEffect } from 'react';

const glassEffect = { backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.08)' };
const styles = {
  container: { display: 'flex', height: '100vh', width: '100vw', background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)', color: 'white', fontFamily: 'sans-serif', overflow: 'hidden' },
  sidebar: { width: '280px', background: 'rgba(30, 41, 59, 0.4)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', ...glassEffect, overflowY: 'auto', flexShrink: 0 },
  main: { flex: 1, padding: '1.75rem 2rem', display: 'flex', flexDirection: 'column', overflowY: 'hidden', minWidth: 0 },
  board: { display: 'flex', gap: '1.5rem', flex: 1, marginTop: '1.25rem', overflowX: 'auto', alignItems: 'stretch' },
  columnBase: { flex: '0 0 320px', background: 'rgba(30, 41, 59, 0.25)', border: '2px solid transparent', borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', transition: 'all 0.3s ease', ...glassEffect },
  columnHighlight: { borderColor: '#a855f7', background: 'rgba(168, 85, 247, 0.15)', boxShadow: '0 0 20px rgba(168, 85, 247, 0.2)' },
  columnBody: { flex: 1, overflowY: 'auto', overflowX: 'hidden', minHeight: 0, marginTop: '0.5rem', paddingRight: '4px', paddingBottom: '40px' },
  cardOuter: { background: 'rgba(51, 65, 85, 0.6)', borderRadius: '8px', cursor: 'grab', overflow: 'hidden', position: 'relative', transition: 'all 0.2s ease', marginBottom: '0.6rem', ...glassEffect },
  cardComplete: { border: '1.5px solid #22c55e', boxShadow: '0 0 14px rgba(34, 197, 94, 0.28)', background: 'rgba(20, 83, 45, 0.35)' },
  cardHover: { transform: 'translateY(-4px)', boxShadow: '0 8px 15px rgba(0, 0, 0, 0.5)', borderColor: '#a855f7' },
  cardDragging: { opacity: '0.5', transform: 'rotate(3deg)', boxShadow: '0 10px 20px rgba(168, 85, 247, 0.3)', borderColor: '#a855f7' },
  cardInner: { padding: '0.75rem 1rem 1rem 1rem' },
  dropIndicator: { height: '3px', background: '#a855f7', borderRadius: '2px', marginBottom: '0.5rem', boxShadow: '0 0 8px rgba(168, 85, 247, 0.6)' },
  input: { padding: '0.5rem', borderRadius: '6px', border: '1px solid #475569', background: 'rgba(15, 23, 42, 0.85)', color: 'white', width: '100%', boxSizing: 'border-box' },
  button: { padding: '0.5rem 1rem', background: '#a855f7', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  btnDanger: { padding: '0.3rem 0.6rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' },
  btnGhost: { padding: '0.3rem 0.6rem', background: '#475569', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modalContent: { background: 'rgba(30, 41, 59, 0.96)', padding: '2rem', borderRadius: '12px', width: '560px', maxWidth: '92vw', maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 4px 20px rgba(0,0,0,0.5)', ...glassEffect },
  commentBox: { background: 'rgba(15, 23, 42, 0.6)', padding: '0.75rem', borderRadius: '6px', marginTop: '0.5rem', borderLeft: '3px solid #a855f7' },
  progressContainer: { width: '100%', height: '8px', background: 'rgba(51, 65, 85, 0.6)', borderRadius: '4px', marginTop: '0.75rem', overflow: 'hidden' },
  progressFill: { height: '100%', background: 'linear-gradient(90deg, #a855f7, #6366f1)', borderRadius: '4px', transition: 'width 0.5s ease-in-out' }
};

const priorityConfig = {
  High: { color: '#ef4444', label: '🔴 Alta (≤ 3 días)', shortLabel: '🔴 Alta', gradient: 'linear-gradient(90deg, #ef4444, #dc2626)' },
  Medium: { color: '#f59e0b', label: '🟡 Media (4-7 días)', shortLabel: '🟡 Media', gradient: 'linear-gradient(90deg, #f59e0b, #d97706)' },
  Low: { color: '#22c55e', label: '🟢 Baja (> 7 días)', shortLabel: '🟢 Baja', gradient: 'linear-gradient(90deg, #22c55e, #16a34a)' }
};

const columns = ['To Do', 'In Progress', 'Review', 'Done'];
const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const fetchHeaders = { 'Content-Type': 'application/json' };

const formatDate = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Cálculo automático de prioridad según fecha de envío
const getAutoPriority = (dueDateStr) => {
  if (!dueDateStr) return 'Low';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [year, month, day] = dueDateStr.split('-').map(Number);
  if (!year || !month || !day) return 'Low';
  const due = new Date(year, month - 1, day);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((due - today) / (1000 * 60 * 60 * 24));

  if (diffDays <= 3) return 'High';
  if (diffDays <= 7) return 'Medium';
  return 'Low';
};

const getWeekDays = () => {
  const days = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const today = new Date();
  const currentDay = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1));
  return Array.from({ length: 7 }, (_, i) => {
    const dateObj = new Date(monday);
    dateObj.setDate(monday.getDate() + i);
    const dateStr = formatDate(dateObj);
    return { label: days[i], dateStr, dayNum: dateObj.getDate(), isToday: dateStr === formatDate(new Date()) };
  });
};

// ============ CHECKLIST DATA ============
const checklistData = [
  {
    client: "Le Bon Marché",
    items: [
      { key: "le-bon-marche-1", text: "Solicitar a Contabilidad el consecutivo SLT, indicando que se requiere Factura de Exportación." },
      { key: "le-bon-marche-2", text: "Reportar al área de Ventas las medidas del embarque (este cliente no requiere booking)." },
      { key: "le-bon-marche-3", text: "Elaborar y entregar al area de empaque los stickers para bolsa y etiqueta." },
      { key: "le-bon-marche-4", text: "Elaborar la factura de forma manual con formato propio del cliente (importador le bon marche)" },
      { key: "le-bon-marche-5", text: "Elaborar el Packing List y corroborar que lleve las respectivas notas." },
      { key: "le-bon-marche-6", text: "Elaborar y entregar al area de despachos rotulos de caja." },
      { key: "le-bon-marche-7", text: "Confirmar que el envío se realice bajo el Incoterm DDP, utilizando la cuenta Coro Cora." },
      { key: "le-bon-marche-8", text: "Programar la entrega para que sea recibida antes de las 12:00 p.m." },
      { key: "le-bon-marche-9", text: "Confirmar que el envío se realice por FedEx, debido a los requisitos de documentación de importación de Le Toit." }
    ]
  },
  {
    client: "Dreamable",
    items: [
      { key: "dreamable-1", text: "Reportar a Ventas las medidas del embarque con mínimo 2 días de anticipación para gestionar el booking." },
      { key: "dreamable-2", text: "Elaborar y entregar al area de empaque los stickers para bolsa y etiqueta." },
      { key: "dreamable-3", text: "Elaborar el Packing List y corroborar que lleve booking reef y codigo SMAPE" },
      { key: "dreamable-4", text: "Elaborar y entregar al area de despachos rotulos de caja." },
      { key: "dreamable-5", text: "Confirmar que el envío se realice bajo el Incoterm DAP." }
    ]
  },
  {
    client: "Liberty",
    items: [
      { key: "liberty-1", text: "Solicitar a Contabilidad el consecutivo SLT, indicando que se requiere Factura de Exportación." },
      { key: "liberty-2", text: "Realizar e imprimir los stickers para bolsa con la cantidad interna por bolsa, la referencia del producto y la información indicada en la PO adjunta a la SO." },
      { key: "liberty-3", text: "Reportar a Ventas las medidas y el número de cajas con 48 horas de anticipación para gestionar el booking." },
      { key: "liberty-4", text: "Elaborar la factura de forma manual y corroborar que lleve booking reef y PO" },
      { key: "liberty-5", text: "Elaborar el Packing List y corroborar que lleve booking reef y PO" },
      { key: "liberty-6", text: "Elaborar y entregar al area de despachos rotulos de caja." },
      { key: "liberty-7", text: "Confirmar que el envío se realice bajo el Incoterm DAP, utilizando la cuenta Coro Cora." }
    ]
  },
  {
    client: "Power by People",
    items: [
      { key: "power-by-people-1", text: "Verificar que toda la información del pedido coincida con el PDF enviado por Ventas." },
      { key: "power-by-people-2", text: "Informar a Ventas cuando la orden esté completa en inventario para solicitar los barcodes." },
      { key: "power-by-people-3", text: "Realizar e imprimir los stickers con los barcodes suministrados por Ventas." },
      { key: "power-by-people-4", text: "Solicitar la Factura al área de Ventas o realizarla. Debe incluir codigo AD (4602900000) y el incoterm (DDP)." },
      { key: "power-by-people-5", text: "Entregar el pedido completo a Ventas 1 o 2 días antes del envío." },
      { key: "power-by-people-6", text: "Realizar el rótulo de cada caja incluyendo: SKU contenidos, Cantidad por SKU, Número de caja con la informacion del cliente adjunta en la SO." },
      { key: "power-by-people-7", text: "Elaborar la Declaración Lacey Act." },
      { key: "power-by-people-8", text: "Colocar el Formato de Autorización de Envío suministrado por ventas en la ventana de la primera caja DHL." },
      { key: "power-by-people-9", text: "Confirmar que el envío se realice bajo el Incoterm DDP, utilizando la cuenta Coro Cora." }
    ]
  },
  {
    client: "Williams Sonoma",
    items: [
      { key: "williams-sonoma-1", text: "Solicitar a Contabilidad el consecutivo SLT, indicando que se requiere Factura de Exportación." },
      { key: "williams-sonoma-2", text: "Realizar la Factura Manual en el formato requerido por el cliente, validando si corresponde a una factura de muestras o de pedido." },
      { key: "williams-sonoma-3", text: "Elaborar el Packing List manual." },
      { key: "williams-sonoma-4", text: "Realizar e imprimir rotulo de caja." },
      { key: "williams-sonoma-5", text: "Confirmar que se utilice la cuenta DHL del cliente." },
      { key: "williams-sonoma-6", text: "Confirmar que el envío se realice bajo el Incoterm EXW." }
    ]
  },
  {
    client: "Al Tayer",
    items: [
      { key: "al-tayer-1", text: "Solicitar a Contabilidad el consecutivo SLT, indicando que se requiere Factura de Exportación." },
      { key: "al-tayer-2", text: "Revisar los códigos EAN y generarlos cuando se requiera." },
      { key: "al-tayer-3", text: "Realizar el sticker de la etiqueta y el sticker de la bolsa." },
      { key: "al-tayer-4", text: "Reportar a Ventas las medidas del embarque con 24 horas de anticipación." },
      { key: "al-tayer-5", text: "Confirmar con Ventas la cuenta DHL del cliente para ello enviar factura y paquete previo al envio." },
      { key: "al-tayer-6", text: "Elaborar Factura Manual." },
      { key: "al-tayer-7", text: "Elaborar Packing List Manual, incluyendo el desglose de productos por caja." },
      { key: "al-tayer-8", text: "Confirmar que el envío se realice bajo el Incoterm EXW." }
    ]
  },
  {
    client: "Tomorrowland",
    items: [
      { key: "tomorrowland-1", text: "Enviar numero de cajas 3 dias antes a contabilidad para solicitar certificado de origen de la DIAN." },
      { key: "tomorrowland-2", text: "Realizar el sticker pequeño con la información correspondiente. Mismo sticker para bolsa y etiqueta" },
      { key: "tomorrowland-3", text: "Reportar a Ventas las medidas del embarque con dos dias de anticipacion." },
      { key: "tomorrowland-4", text: "Elaborar Factura Manual." },
      { key: "tomorrowland-5", text: "Elaborar Packing List Manual, incluyendo el desglose de productos por caja." },
      { key: "tomorrowland-6", text: "Confirmar con Ventas la cuenta FedEx del cliente para ello enviar factura y paquete previo al envio.." },
      { key: "tomorrowland-7", text: "Confirmar que el envío se realice bajo el Incoterm EXW." }
    ]
  },
  {
    client: "Tukernuck",
    items: [
      { key: "tukernuck-1", text: "Realizar sticker pequeño y mediano." },
      { key: "tukernuck-2", text: "Reportar a Ventas las medidas y el número de cajas para gestionar el booking." },
      { key: "tukernuck-3", text: "Confirmar que el envío se realice bajo el Incoterm DAP." }
    ]
  },
  {
    client: "Harrods",
    items: [
      { key: "harrods-1", text: "Solicitar a Contabilidad el consecutivo SLT, indicando que se requiere Factura de Exportación." },
      { key: "harrods-2", text: "Reportar a Ventas las medidas del embarque con dos dias de anticipacion." },
      { key: "harrods-3", text: "Realizar el sticker pequeño con la información correspondiente. Mismo sticker para bolsa y etiqueta" },
      { key: "harrods-4", text: "Elaborar Factura Manual." },
      { key: "harrods-5", text: "Elaborar Packing List Manual, incluyendo el desglose de productos por caja." },
      { key: "harrods-6", text: "Realizar e imprimir rotulo de caja." },
      { key: "harrods-7", text: "Confirmar que el envío se realice bajo el Incoterm DAP." }
    ]
  },
  {
    client: "Tavola",
    items: [
      { key: "tavola-1", text: "Solicitar a ventas factura del pedido" },
      { key: "tavola-2", text: "Realizar el sticker mediano para la bolsa y el sticker pequeño para la etiqueta." },
      { key: "tavola-3", text: "Reportar a Ventas las medidas del embarque." }
    ]
  },
  {
    client: "Mis Alice",
    items: [
      { key: "Mis Alice-1", text: "Realizar el sticker pequeño con la información suministrada por ventas" },
      { key: "Mis Alice-2", text: "Reportar a Ventas las medidas del embarque y la fecha estimada para gestionar el booking." },
      { key: "Mis Alice-3", text: "Programar la entrega para que sea recibida antes de las 12:00 p.m." },
      { key: "Mis Alice-4", text: "Realizar e imprimir rotulo de caja." },
      { key: "Mis Alice-5", text: "Confirmar que el envío se realice bajo el Incoterm DAP." }
    ]
  },
  {
    client: "Printems",
    items: [
      { key: "printems-1", text: "Solicitar a Contabilidad el consecutivo SLT, indicando que se requiere Factura de Exportación." },
      { key: "printems-2", text: "Reportar a Ventas las medidas del embarque y la fecha estimada para gestionar el booking." },
      { key: "printems-3", text: "Elaborar factura manual" },
      { key: "printems-4", text: "Confirmar que el envío se realice bajo el Incoterm DAP." }
    ]
  },
  {
    client: "Bongenie",
    items: [
      { key: "Bongenie-1", text: "Solicitar a Contabilidad el consecutivo SLT, indicando que se requiere Factura de Exportación." },
      { key: "Bongenie-2", text: "Reportar a Ventas las medidas del embarque y la fecha estimada para gestionar el booking." },
      { key: "Bongenie-3", text: "Elaborar factura manual" },
      { key: "Bongenie-4", text: "Elaborar Packing List Manual" },
      { key: "Bongenie-5", text: "Confirmar que el envío se realice bajo el Incoterm DAP." }
    ]
  },
  {
    client: "Arcadia",
    items: [
      { key: "Arcadia-1", text: "Enviar numero de cajas 3 dias antes a contabilidad para solicitar certificado de origen de la DIAN." },
      { key: "Arcadia-2", text: "Solicitar a Contabilidad el consecutivo SLT, indicando que se requiere Factura de Exportación." },
      { key: "Arcadia-3", text: "Packing List zoho, Se incluye firma en color azul, sello, numero de cajas y pesos en el paquete" },
      { key: "Arcadia-4", text: "Elaborar factura manual incluyendo numero de cajas y pesos" },
      { key: "Arcadia-5", text: "Confirmar que el envío se realice bajo el Incoterm DAP." }
    ]
  },
  {
    client: "Jordan Rivers",
    items: [
      { key: "Jordan Rivers-1", text: "Enviar numero de cajas 3 dias antes a contabilidad para solicitar certificado de origen de la DIAN." },
      { key: "Jordan Rivers-2", text: "Solicitar a Contabilidad el consecutivo SLT, indicando que se requiere Factura de Exportación." },
      { key: "Jordan Rivers-3", text: "Reportar a Ventas las medidas del embarque y la fecha estimada para gestionar el booking." },
      { key: "Jordan Rivers-4", text: "Packing List manual firmado con tinta azul y sello" },
      { key: "Jordan Rivers-5", text: "Elaborar factura manual firmado con tinta azul y sello" },
      { key: "Jordan Rivers-6", text: "Confirmar que el envío se realice bajo el Incoterm DAP o EXW en caso de que recojan." }
    ]
  }
];

// Helpers para vincular tarjetas a Clientes Especiales e independizar sus checklists
const parseTaskClient = (title = '') => {
  const match = title.match(/^\[(.*?)\]\s*(.*)$/);
  if (match) {
    const found = checklistData.find(c => c.client.toLowerCase() === match[1].toLowerCase());
    if (found) return { client: found.client, cleanTitle: match[2] };
  }
  return { client: '', cleanTitle: title };
};

const buildTaskTitle = (client, cleanTitle) => {
  const trimmed = cleanTitle.trim();
  return client ? `[${client}] ${trimmed}` : trimmed;
};

const makeTaskItemKey = (taskId, itemKey) => `task_${taskId}__${itemKey}`;

const isChecklistActiveForTask = (task) => task.status !== 'Review' && task.status !== 'Done';

const getTaskChecklistStats = (task, checklistStates) => {
  if (!isChecklistActiveForTask(task)) return null;
  const { client } = parseTaskClient(task.title);
  if (!client) return null;
  const group = checklistData.find(c => c.client === client);
  if (!group) return null;
  const total = group.items.length;
  const checked = group.items.filter(i => checklistStates[makeTaskItemKey(task.id, i.key)]).length;
  const percent = total === 0 ? 0 : Math.round((checked / total) * 100);
  return { client, group, total, checked, percent, isComplete: total > 0 && checked === total };
};

// ============ TASK MODAL ============
function TaskModal({ task, checklistStates, onToggleCheck, onClose, onUpdate, onDelete, onRefresh, onGoToClientChecklist }) {
  const parsed = parseTaskClient(task.title);
  const [editClient, setEditClient] = useState(parsed.client);
  const [editTitle, setEditTitle] = useState(parsed.cleanTitle);
  const [editDesc, setEditDesc] = useState(task.description || '');
  const [editDate, setEditDate] = useState(task.dueDate || formatDate(new Date()));
  const [commentText, setCommentText] = useState('');
  const [commentDate, setCommentDate] = useState(formatDate(new Date()));
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editCommentText, setEditCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const [showChecklistInModal, setShowChecklistInModal] = useState(false);

  const autoPriority = getAutoPriority(editDate);
  const prioInfo = priorityConfig[autoPriority];
  const canHaveChecklist = isChecklistActiveForTask(task);
  const clientGroup = canHaveChecklist ? checklistData.find(c => c.client === editClient) : null;

  const handleSaveEdit = async () => {
    if (!editTitle.trim() || !editDate) return;
    const effectiveClient = canHaveChecklist ? editClient : '';
    const fullTitle = buildTaskTitle(effectiveClient, editTitle);
    const res = await fetch(`${BASE_URL}/tasks/${task.id}`, {
      method: 'PUT',
      headers: fetchHeaders,
      body: JSON.stringify({
        title: fullTitle,
        description: editDesc,
        dueDate: editDate,
        priority: autoPriority
      })
    });
    if (res.ok) {
      const updated = await res.json();
      onUpdate({ ...updated, title: fullTitle, dueDate: editDate, priority: autoPriority });
      onClose();
    }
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
      if (res.ok) { setCommentText(''); onRefresh(); }
      else { const errData = await res.json().catch(() => ({})); setCommentError(`Error al guardar avance (${res.status}): ${errData.error || 'Desconocido'}`); }
    } catch (err) { setCommentError('Error de conexión. ¿Está el servidor activo?'); }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const res = await fetch(`${BASE_URL}/comments/${commentId}`, { method: 'DELETE', headers: fetchHeaders });
      if (res.ok) { onRefresh(); } else { setCommentError('Error al eliminar avance'); }
    } catch (err) { setCommentError('Error de conexión al eliminar avance'); }
  };

  const handleSaveEditComment = async (commentId) => {
    if (!editCommentText.trim()) return;
    try {
      const res = await fetch(`${BASE_URL}/comments/${commentId}`, {
        method: 'PUT', headers: fetchHeaders,
        body: JSON.stringify({ text: editCommentText })
      });
      if (res.ok) { setEditingCommentId(null); onRefresh(); } else { setCommentError('Error al editar avance'); }
    } catch (err) { setCommentError('Error de conexión al editar avance'); }
  };

  const checkedInModal = clientGroup
    ? clientGroup.items.filter(i => checklistStates[makeTaskItemKey(task.id, i.key)]).length
    : 0;

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
          <h3 style={{margin: 0}}>Editar Tarea</h3>
          <button onClick={onClose} style={{background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.5rem'}}>✖</button>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.25rem'}}>
          <div style={{display: 'flex', gap: '0.75rem', flexWrap: 'wrap'}}>
            {canHaveChecklist && (
              <div style={{flex: '1 1 200px'}}>
                <label style={{fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '4px'}}>Cliente Especial (Checklist)</label>
                <select value={editClient} onChange={(e) => setEditClient(e.target.value)} style={styles.input}>
                  <option value="">General (Sin checklist)</option>
                  {checklistData.map(c => <option key={c.client} value={c.client}>{c.client}</option>)}
                </select>
              </div>
            )}
            <div style={{flex: '1 1 160px'}}>
              <label style={{fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '4px'}}>Fecha límite *</label>
              <input type="date" required value={editDate} onChange={(e) => setEditDate(e.target.value)} style={styles.input} />
            </div>
          </div>

          <div>
            <label style={{fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '4px'}}>Título / Pedido</label>
            <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} style={styles.input} />
          </div>

          <textarea rows="4" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Añadir descripción..." style={{ ...styles.input, resize: 'vertical', minHeight: '80px' }} />

          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(15, 23, 42, 0.5)', padding: '0.5rem 0.75rem', borderRadius: '6px'}}>
            <span style={{fontSize: '0.8rem', color: '#94a3b8'}}>Prioridad automática por fecha:</span>
            <span style={{fontSize: '0.85rem', fontWeight: 'bold', color: prioInfo.color}}>{prioInfo.label}</span>
          </div>

          <div style={{display: 'flex', gap: '0.75rem', flexWrap: 'wrap'}}>
            <button onClick={handleSaveEdit} style={styles.button}>💾 Guardar Cambios</button>
            {canHaveChecklist && editClient && (
              <button
                type="button"
                onClick={() => onGoToClientChecklist(editClient)}
                style={{...styles.btnGhost, background: 'rgba(168, 85, 247, 0.25)', border: '1px solid #a855f7', padding: '0.5rem 0.85rem', fontSize: '0.8rem'}}
              >
                📋 Ir a pestaña de {editClient}
              </button>
            )}
            <button onClick={handleDelete} style={{...styles.btnDanger, marginLeft: 'auto', padding: '0.5rem 0.85rem'}}>🗑 Eliminar</button>
          </div>
        </div>

        {/* Checklist rápido dentro de la tarjeta (solo si no ha pasado a Review/Done) */}
        {clientGroup && (
          <>
            <hr style={{borderColor: '#475569', margin: '1rem 0'}}/>
            <div style={{marginBottom: '1rem'}}>
              <div
                onClick={() => setShowChecklistInModal(!showChecklistInModal)}
                style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', background: 'rgba(15, 23, 42, 0.6)', padding: '0.6rem 0.85rem', borderRadius: '6px', border: checkedInModal === clientGroup.items.length ? '1px solid #22c55e' : '1px solid rgba(255,255,255,0.08)'}}
              >
                <span style={{fontWeight: 'bold', fontSize: '0.9rem', color: checkedInModal === clientGroup.items.length ? '#22c55e' : '#e2e8f0'}}>
                  {showChecklistInModal ? '▼' : '▶'} Checklist independiente – {editClient} ({checkedInModal}/{clientGroup.items.length})
                </span>
                <span style={{fontSize: '0.75rem', color: '#a855f7'}}>{showChecklistInModal ? 'Ocultar' : 'Desplegar'}</span>
              </div>
              {showChecklistInModal && (
                <div style={{padding: '0.6rem 0.5rem 0.2rem 0.5rem', maxHeight: '220px', overflowY: 'auto'}}>
                  {clientGroup.items.map(item => {
                    const scopedKey = makeTaskItemKey(task.id, item.key);
                    const isChecked = checklistStates[scopedKey] || false;
                    return (
                      <div
                        key={scopedKey}
                        onClick={() => onToggleCheck(scopedKey, !isChecked)}
                        style={{display: 'flex', alignItems: 'flex-start', gap: '0.5rem', padding: '0.4rem 0', cursor: 'pointer', opacity: isChecked ? 0.55 : 1}}
                      >
                        <div style={{
                          width: '17px', height: '17px', borderRadius: '4px', border: isChecked ? 'none' : '2px solid #6366f1',
                          background: isChecked ? '#22c55e' : 'transparent', flexShrink: 0, marginTop: '2px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: 'white', fontWeight: 'bold'
                        }}>
                          {isChecked ? '✓' : ''}
                        </div>
                        <span style={{fontSize: '0.82rem', color: isChecked ? '#64748b' : '#e2e8f0', textDecoration: isChecked ? 'line-through' : 'none'}}>
                          {item.text}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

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

// ============ TASK CARD ============
function TaskCard({ task, checklistStates, onDragStart, onDragEnd, onOpenModal, isDraggingGlobal, onDragOverItem, isDragOverItem }) {
  const [isHovering, setIsHovering] = useState(false);

  const autoPrio = getAutoPriority(task.dueDate);
  const prioGradient = priorityConfig[autoPrio].gradient;
  const prioColor = priorityConfig[autoPrio].color;

  const { client, cleanTitle } = parseTaskClient(task.title);
  const checkStats = getTaskChecklistStats(task, checklistStates);
  const showClientBadge = Boolean(client && isChecklistActiveForTask(task));
  const isChecklistDone = checkStats?.isComplete || false;

  let currentOuterStyle = styles.cardOuter;
  if (isChecklistDone) currentOuterStyle = { ...currentOuterStyle, ...styles.cardComplete };
  if (isDraggingGlobal) currentOuterStyle = { ...currentOuterStyle, ...styles.cardDragging };
  else if (isHovering) currentOuterStyle = { ...currentOuterStyle, ...styles.cardHover };

  return (
    <div onDragOver={(e) => { e.preventDefault(); onDragOverItem(task.id); }}>
      {isDragOverItem && <div style={styles.dropIndicator}></div>}
      <div
        style={currentOuterStyle}
        draggable
        onDragStart={(e) => onDragStart(e, task.id)}
        onDragEnd={onDragEnd}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div style={{ height: '6px', background: isChecklistDone ? 'linear-gradient(90deg, #22c55e, #10b981)' : prioGradient }}></div>
        <div style={styles.cardInner}>
          {/* Etiquetas superiores: Cliente y Estado de Checklist */}
          {(showClientBadge || isChecklistDone) && (
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px', marginBottom: '0.4rem', flexWrap: 'wrap'}}>
              {showClientBadge && (
                <span style={{fontSize: '0.68rem', background: 'rgba(168, 85, 247, 0.25)', border: '1px solid rgba(168, 85, 247, 0.5)', color: '#e9d5ff', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold'}}>
                  🏷️ {client}
                </span>
              )}
              {isChecklistDone ? (
                <span style={{fontSize: '0.68rem', background: 'rgba(34, 197, 94, 0.25)', border: '1px solid #22c55e', color: '#86efac', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold'}}>
                  ✅ Despacho Listo
                </span>
              ) : checkStats ? (
                <span style={{fontSize: '0.68rem', color: '#cbd5e1', background: 'rgba(15, 23, 42, 0.5)', padding: '2px 6px', borderRadius: '4px'}}>
                  📋 {checkStats.checked}/{checkStats.total}
                </span>
              ) : null}
            </div>
          )}

          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1}}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: prioColor, boxShadow: `0 0 6px ${prioColor}`, flexShrink: 0 }}></div>
              <strong style={{flex: 1, fontSize: '0.95rem'}}>{cleanTitle}</strong>
            </div>
            <button onClick={() => onOpenModal(task)} style={styles.btnGhost}>✏️</button>
          </div>

          {task.description && (
            <p style={{fontSize: '0.8rem', color: '#94a3b8', margin: '0.5rem 0 0 0', wordBreak: 'break-word', paddingLeft: '16px'}}>
              {task.description}
            </p>
          )}

          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.6rem', paddingLeft: '16px', gap: '0.4rem', flexWrap: 'wrap'}}>
            {task.dueDate && (
              <div style={{ fontSize: '0.78rem', color: prioColor, fontWeight: 'bold' }}>
                📅 {task.dueDate} ({priorityConfig[autoPrio].shortLabel})
              </div>
            )}
            {(task.comments && task.comments.length > 0) && (
              <div style={{ fontSize: '0.78rem', color: '#a855f7' }}>💬 {task.comments.length}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ COLUMN ============
function Column({ status, tasks, checklistStates, onDrop, onDragOver, onDragStart, onDragEnd, onOpenModal, draggedTaskId, isDragOver, dragOverItemId, onDragOverItem }) {
  const columnStyle = isDragOver ? { ...styles.columnBase, ...styles.columnHighlight } : styles.columnBase;
  return (
    <div style={columnStyle} onDragOver={(e) => onDragOver(e, status)} onDrop={(e) => onDrop(e, status)}>
      <h3 style={{borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem', margin: 0}}>{status} ({tasks.length})</h3>
      <div style={styles.columnBody} onDragOver={(e) => { if (e.target === e.currentTarget) { onDragOverItem(null); } }}>
        {tasks.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            checklistStates={checklistStates}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onOpenModal={onOpenModal}
            isDraggingGlobal={draggedTaskId === task.id}
            onDragOverItem={onDragOverItem}
            isDragOverItem={dragOverItemId === task.id}
          />
        ))}
      </div>
    </div>
  );
}

// ============ CHECKLIST VIEW (1 CLIENTE A LA DERECHA, INDEPENDIENTE POR TARJETA) ============
function ChecklistView({ selectedClient, tasks, checklistStates, onToggleCheck, onOpenTaskModal }) {
  const clientGroup = checklistData.find(c => c.client === selectedClient) || checklistData[0];
  const clientTasks = tasks.filter(
    t => isChecklistActiveForTask(t) && parseTaskClient(t.title).client === clientGroup.client
  );

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', paddingRight: '8px' }}>
      <div style={{marginBottom: '1.25rem'}}>
        <h2 style={{margin: 0, fontSize: '1.45rem'}}>📋 Condiciones de Despacho – {clientGroup.client}</h2>
        <p style={{margin: '0.4rem 0 0 0', color: '#a855f7', fontSize: '0.9rem', fontWeight: 'bold'}}>
          {clientTasks.length > 0
            ? `${clientTasks.length} tarjeta(s) activa(s) en preparación (al pasar a Review se elimina su checklist)`
            : 'Sin tarjetas activas en preparación para este cliente — Mostrando plantilla de condiciones'}
        </p>
      </div>

      {clientTasks.length === 0 ? (
        <div style={{background: 'rgba(30, 41, 59, 0.4)', borderRadius: '10px', padding: '1.25rem', ...glassEffect}}>
          <div style={{marginBottom: '0.75rem', fontSize: '0.85rem', color: '#94a3b8'}}>
            💡 Crea una tarjeta en la pestaña <strong>Kanban</strong> seleccionando el cliente <strong>{clientGroup.client}</strong> para llevar el control independiente de ese embarque.
          </div>
          {clientGroup.items.map((item, idx) => (
            <div key={item.key} style={{display: 'flex', alignItems: 'flex-start', gap: '0.6rem', padding: '0.5rem 0', borderBottom: idx < clientGroup.items.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none'}}>
              <span style={{color: '#a855f7', fontWeight: 'bold', fontSize: '0.85rem'}}>{idx + 1}.</span>
              <span style={{fontSize: '0.88rem', color: '#e2e8f0', lineHeight: '1.4'}}>{item.text}</span>
            </div>
          ))}
        </div>
      ) : (
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.25rem'}}>
          {clientTasks.map(task => {
            const { cleanTitle } = parseTaskClient(task.title);
            const stats = getTaskChecklistStats(task, checklistStates);
            const autoPrio = getAutoPriority(task.dueDate);

            return (
              <div
                key={task.id}
                style={{
                  background: 'rgba(30, 41, 59, 0.45)',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  ...glassEffect,
                  border: stats.isComplete ? '1.5px solid #22c55e' : '1px solid rgba(255, 255, 255, 0.1)'
                }}
              >
                {/* Cabecera de la tarjeta vinculada */}
                <div style={{padding: '1rem 1.25rem', background: stats.isComplete ? 'rgba(34, 197, 94, 0.15)' : 'rgba(15, 23, 42, 0.5)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.06)'}}>
                  <div>
                    <div style={{display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap'}}>
                      <span style={{fontWeight: 'bold', fontSize: '1.05rem', color: stats.isComplete ? '#4ade80' : 'white'}}>
                        {stats.isComplete ? '✅ ' : '📦 '}{cleanTitle}
                      </span>
                      <span style={{fontSize: '0.72rem', padding: '2px 8px', borderRadius: '12px', background: 'rgba(168, 85, 247, 0.25)', color: '#e9d5ff'}}>
                        Columna: {task.status}
                      </span>
                      {task.dueDate && (
                        <span style={{fontSize: '0.75rem', color: priorityConfig[autoPrio].color, fontWeight: 'bold'}}>
                          📅 {task.dueDate} ({priorityConfig[autoPrio].shortLabel})
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                    <span style={{fontSize: '0.82rem', color: stats.isComplete ? '#4ade80' : '#cbd5e1', fontWeight: 'bold'}}>
                      {stats.checked} / {stats.total} ({stats.percent}%)
                    </span>
                    <div style={{width: '90px', height: '7px', background: 'rgba(51, 65, 85, 0.7)', borderRadius: '4px', overflow: 'hidden'}}>
                      <div style={{height: '100%', width: `${stats.percent}%`, background: stats.isComplete ? '#22c55e' : 'linear-gradient(90deg, #a855f7, #6366f1)', transition: 'width 0.3s'}}></div>
                    </div>
                    <button onClick={() => onOpenTaskModal(task)} style={styles.btnGhost}>✏️ Ver Tarea</button>
                  </div>
                </div>

                {/* Ítems del checklist exclusivos de esta tarjeta */}
                <div style={{padding: '0.75rem 1.25rem 1rem 1.25rem'}}>
                  {clientGroup.items.map((item, idx) => {
                    const scopedKey = makeTaskItemKey(task.id, item.key);
                    const isChecked = checklistStates[scopedKey] || false;
                    return (
                      <div
                        key={scopedKey}
                        onClick={() => onToggleCheck(scopedKey, !isChecked)}
                        style={{display: 'flex', alignItems: 'flex-start', gap: '0.65rem', padding: '0.5rem 0', cursor: 'pointer', opacity: isChecked ? 0.55 : 1, borderBottom: idx < clientGroup.items.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none'}}
                      >
                        <div style={{
                          width: '18px', height: '18px', borderRadius: '4px', border: isChecked ? 'none' : '2px solid #6366f1',
                          background: isChecked ? '#22c55e' : 'transparent', flexShrink: 0, marginTop: '2px',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.68rem', color: 'white', fontWeight: 'bold', transition: 'all 0.2s'
                        }}>
                          {isChecked ? '✓' : ''}
                        </div>
                        <span style={{fontSize: '0.88rem', color: isChecked ? '#64748b' : '#e2e8f0', textDecoration: isChecked ? 'line-through' : 'none', lineHeight: '1.45', transition: 'all 0.2s'}}>
                          {item.text}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [tasks, setTasks] = useState([]);
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState(null);
  const [filterDate, setFilterDate] = useState(null);
  const [dragOverItemId, setDragOverItemId] = useState(null);

  const [newTaskClient, setNewTaskClient] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState(formatDate(new Date()));

  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const selectedTask = selectedTaskId ? tasks.find(t => t.id === selectedTaskId) || null : null;
  const weekDays = getWeekDays();

  const [activeView, setActiveView] = useState('kanban');
  const [selectedClient, setSelectedClient] = useState(checklistData[0].client);
  const [checklistStates, setChecklistStates] = useState({});

  const fetchTasks = (retry = 1) => {
    fetch(`${BASE_URL}/tasks`, { headers: fetchHeaders })
      .then(res => res.json())
      .then(data => { if (Array.isArray(data)) setTasks(data); })
      .catch(err => {
        console.error('Error fetching tasks:', err);
        if (retry <= 3) setTimeout(() => fetchTasks(retry + 1), 4000);
      });
  };

  const fetchChecklist = () => {
    fetch(`${BASE_URL}/checklist`, { headers: fetchHeaders })
      .then(res => res.json())
      .then(data => {
        const stateMap = {};
        if (Array.isArray(data)) data.forEach(item => { stateMap[item.itemKey] = item.checked; });
        setChecklistStates(stateMap);
      })
      .catch(err => console.error('Error fetching checklist:', err));
  };

  useEffect(() => { fetchTasks(); fetchChecklist(); }, []);

  const handleToggleCheck = async (scopedItemKey, checked) => {
    setChecklistStates(prev => ({ ...prev, [scopedItemKey]: checked }));
    try {
      await fetch(`${BASE_URL}/checklist/${encodeURIComponent(scopedItemKey)}`, {
        method: 'PUT', headers: fetchHeaders,
        body: JSON.stringify({ checked })
      });
    } catch (err) {
      setChecklistStates(prev => ({ ...prev, [scopedItemKey]: !checked }));
      console.error('Error toggling checklist:', err);
    }
  };

  // Limpia las casillas marcadas en base de datos y estado local para una tarjeta específica
  const clearChecklistForTask = async (taskId, clientName) => {
    const group = checklistData.find(c => c.client === clientName);
    if (!group) return;

    const keysToClear = group.items
      .map(i => makeTaskItemKey(taskId, i.key))
      .filter(k => checklistStates[k]);

    setChecklistStates(prev => {
      const next = { ...prev };
      group.items.forEach(i => { delete next[makeTaskItemKey(taskId, i.key)]; });
      return next;
    });

    await Promise.all(
      keysToClear.map(k =>
        fetch(`${BASE_URL}/checklist/${encodeURIComponent(k)}`, {
          method: 'PUT',
          headers: fetchHeaders,
          body: JSON.stringify({ checked: false })
        }).catch(err => console.error('Error clearing checklist item:', err))
      )
    );
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !newTaskDate) return;
    const autoPriority = getAutoPriority(newTaskDate);
    const fullTitle = buildTaskTitle(newTaskClient, newTaskTitle);

    const res = await fetch(`${BASE_URL}/tasks`, {
      method: 'POST',
      headers: fetchHeaders,
      body: JSON.stringify({ title: fullTitle, dueDate: newTaskDate, priority: autoPriority })
    });
    if (res.ok) {
      const newTask = await res.json();
      setTasks(prev => [...prev, newTask]);
      setNewTaskTitle('');
      setNewTaskClient('');
      setNewTaskDate(formatDate(new Date()));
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

    const { client: previousClient, cleanTitle } = parseTaskClient(draggedTask.title);
    const shouldRemoveChecklist = targetStatus === 'Review' && Boolean(previousClient);
    const updatedTitle = shouldRemoveChecklist ? cleanTitle : draggedTask.title;

    updatedTasks = updatedTasks.filter(t => t.id !== draggedTaskId);
    const columnTasks = updatedTasks.filter(t => t.status === targetStatus);
    const otherTasks = updatedTasks.filter(t => t.status !== targetStatus);
    let insertIndex = columnTasks.length;
    if (dragOverItemId) {
      const hoverIndex = columnTasks.findIndex(t => t.id === dragOverItemId);
      if (hoverIndex !== -1) insertIndex = hoverIndex;
    }

    const newDraggedTask = { ...draggedTask, status: targetStatus, title: updatedTitle };
    columnTasks.splice(insertIndex, 0, newDraggedTask);
    const reorderPayload = columnTasks.map((t, index) => ({ id: t.id, status: targetStatus, order: index }));
    const finalTasks = [...otherTasks, ...columnTasks.map((t, i) => ({ ...t, order: i }))];
    setTasks(finalTasks);
    handleDragEnd();

    // Si pasó a "Review", se elimina su checklist asociado y se desvincula el cliente del título
    if (shouldRemoveChecklist) {
      clearChecklistForTask(draggedTask.id, previousClient);
      fetch(`${BASE_URL}/tasks/${draggedTask.id}`, {
        method: 'PUT',
        headers: fetchHeaders,
        body: JSON.stringify({
          title: cleanTitle,
          description: draggedTask.description || '',
          dueDate: draggedTask.dueDate,
          priority: getAutoPriority(draggedTask.dueDate)
        })
      }).catch(err => console.error('Error unlinking checklist on Review:', err));
    }

    try {
      await fetch(`${BASE_URL}/tasks/reorder`, { method: 'PUT', headers: fetchHeaders, body: JSON.stringify({ tasks: reorderPayload }) });
    } catch (err) { fetchTasks(); }
  };

  const handleUpdateTask = (updatedTask) => setTasks(prev => prev.map(t => t.id === updatedTask.id ? { ...t, ...updatedTask, comments: t.comments } : t));

  const handleDeleteTask = (taskId) => {
    const taskToDelete = tasks.find(t => t.id === taskId);
    if (taskToDelete) {
      const { client } = parseTaskClient(taskToDelete.title);
      if (client) clearChecklistForTask(taskId, client);
    }
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const filteredTasks = filterDate ? tasks.filter(t => t.dueDate === filterDate) : tasks;
  const totalFiltered = filteredTasks.length;
  const doneFiltered = filteredTasks.filter(t => t.status === 'Done').length;
  const progressPercent = totalFiltered === 0 ? 0 : Math.round((doneFiltered / totalFiltered) * 100);

  const newTaskPreviewPrio = getAutoPriority(newTaskDate);

  return (
    <>
      <style>{`
        html, body, #root { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #0f172a; }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.3); border-radius: 4px; }
        ::-webkit-scrollbar-thumb { background: #6366f1; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #a855f7; }
      `}</style>

      <div style={styles.container}>
        <div style={styles.sidebar}>
          <div>
            <h2 style={{ color: '#a855f7', margin: 0 }}>PMS Pro 🚀</h2>
            <p style={{fontSize: '0.85rem', color: '#94a3b8', margin: '0.25rem 0 0 0'}}>Gestión Agile – Coro Cora</p>
          </div>

          <div style={{display: 'flex', gap: '0.25rem'}}>
            <button
              onClick={() => setActiveView('kanban')}
              style={{flex: 1, padding: '0.5rem', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.75rem', transition: 'all 0.2s', background: activeView === 'kanban' ? '#a855f7' : 'rgba(51, 65, 85, 0.5)', color: activeView === 'kanban' ? 'white' : '#94a3b8'}}
            >
              📋 Kanban
            </button>
            <button
              onClick={() => setActiveView('checklist')}
              style={{flex: 1, padding: '0.5rem', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.75rem', transition: 'all 0.2s', background: activeView === 'checklist' ? '#a855f7' : 'rgba(51, 65, 85, 0.5)', color: activeView === 'checklist' ? 'white' : '#94a3b8'}}
            >
              ✅ Clientes
            </button>
          </div>

          {activeView === 'kanban' && (
            <div style={{marginTop: '0.5rem'}}>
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
          )}

          {activeView === 'checklist' && (
            <div style={{display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '0.25rem'}}>
              <div style={{fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.25rem', fontWeight: 'bold'}}>Selecciona un cliente:</div>
              {checklistData.map(cg => {
                const isSelected = selectedClient === cg.client;
                const clientTasks = tasks.filter(
                  t => isChecklistActiveForTask(t) && parseTaskClient(t.title).client === cg.client
                );
                const completedOrders = clientTasks.filter(t => getTaskChecklistStats(t, checklistStates)?.isComplete).length;
                const allActiveDone = clientTasks.length > 0 && completedOrders === clientTasks.length;

                return (
                  <div
                    key={cg.client}
                    onClick={() => setSelectedClient(cg.client)}
                    style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '0.45rem 0.6rem', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer',
                      background: isSelected ? 'rgba(168, 85, 247, 0.3)' : 'transparent',
                      border: isSelected ? '1px solid #a855f7' : '1px solid transparent',
                      transition: 'all 0.15s'
                    }}
                  >
                    <span style={{color: isSelected ? 'white' : (allActiveDone ? '#4ade80' : '#cbd5e1'), fontWeight: isSelected ? 'bold' : 'normal', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1}}>
                      {allActiveDone ? '✅ ' : '👤 '}{cg.client}
                    </span>
                    {clientTasks.length > 0 && (
                      <span style={{
                        fontSize: '0.68rem', padding: '1px 6px', borderRadius: '10px', marginLeft: '4px', fontWeight: 'bold',
                        background: allActiveDone ? 'rgba(34, 197, 94, 0.25)' : 'rgba(99, 102, 241, 0.25)',
                        color: allActiveDone ? '#4ade80' : '#a5b4fc'
                      }}>
                        {completedOrders}/{clientTasks.length}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div style={{marginTop: 'auto', fontSize: '0.78rem', color: '#64748b', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.85rem'}}>
            {activeView === 'kanban' ? (
              <>
                <p style={{margin: '0.2rem 0'}}>Mostrando: {totalFiltered} tareas</p>
                <p style={{margin: '0.2rem 0'}}>Completadas: {doneFiltered}</p>
              </>
            ) : (
              <>
                <p style={{margin: '0.2rem 0'}}>Clientes especiales: {checklistData.length}</p>
                <p style={{margin: '0.2rem 0'}}>
                  Pedidos activos: {tasks.filter(t => isChecklistActiveForTask(t) && parseTaskClient(t.title).client).length}
                </p>
              </>
            )}
          </div>
        </div>

        <div style={styles.main}>
          {activeView === 'kanban' ? (
            <>
              <h2 style={{marginTop: 0, marginBottom: '0.75rem'}}>Tablero de Tareas</h2>
              <div style={{marginBottom: '1rem'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.2rem'}}>
                  <span>Progreso {filterDate ? '(Filtrado)' : 'General'}</span>
                  <span>{progressPercent}%</span>
                </div>
                <div style={styles.progressContainer}>
                  <div style={{...styles.progressFill, width: `${progressPercent}%`}}></div>
                </div>
              </div>

              <form onSubmit={handleCreateTask} style={{ background: 'rgba(30, 41, 59, 0.4)', padding: '0.85rem 1rem', borderRadius: '8px', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', ...glassEffect }}>
                <select
                  value={newTaskClient}
                  onChange={(e) => setNewTaskClient(e.target.value)}
                  style={{ ...styles.input, flex: '0 0 185px' }}
                >
                  <option value="">🏷️ Cliente (Opcional)</option>
                  {checklistData.map(c => <option key={c.client} value={c.client}>{c.client}</option>)}
                </select>

                <input
                  type="text"
                  required
                  placeholder="Pedido o tarea (ej. SO26696)..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  style={{ ...styles.input, flex: 1, minWidth: '170px' }}
                />

                <input
                  type="date"
                  required
                  value={newTaskDate}
                  onChange={(e) => setNewTaskDate(e.target.value)}
                  style={{ ...styles.input, flex: '0 0 150px' }}
                />

                <div style={{fontSize: '0.78rem', fontWeight: 'bold', color: priorityConfig[newTaskPreviewPrio].color, background: 'rgba(15, 23, 42, 0.7)', padding: '0.45rem 0.7rem', borderRadius: '6px', border: `1px solid ${priorityConfig[newTaskPreviewPrio].color}`}}>
                  {priorityConfig[newTaskPreviewPrio].label}
                </div>

                <button type="submit" style={styles.button}>+ Agregar</button>
              </form>

              <div style={styles.board}>
                {columns.map(status => (
                  <Column
                    key={status}
                    status={status}
                    tasks={filteredTasks.filter(t =>
                      status === 'To Do'
                        ? (t.status === 'To Do' || !columns.includes(t.status))
                        : t.status === status
                    )}
                    checklistStates={checklistStates}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                    onOpenModal={(task) => setSelectedTaskId(task.id)}
                    draggedTaskId={draggedTaskId}
                    isDragOver={dragOverStatus === status}
                    dragOverItemId={dragOverItemId}
                    onDragOverItem={(id) => setDragOverItemId(id)}
                  />
                ))}
              </div>
            </>
          ) : (
            <ChecklistView
              selectedClient={selectedClient}
              tasks={tasks}
              checklistStates={checklistStates}
              onToggleCheck={handleToggleCheck}
              onOpenTaskModal={(task) => setSelectedTaskId(task.id)}
            />
          )}
        </div>

        {selectedTask && (
          <TaskModal
            task={selectedTask}
            checklistStates={checklistStates}
            onToggleCheck={handleToggleCheck}
            onClose={() => setSelectedTaskId(null)}
            onUpdate={handleUpdateTask}
            onDelete={handleDeleteTask}
            onRefresh={fetchTasks}
            onGoToClientChecklist={(clientName) => {
              setSelectedTaskId(null);
              setSelectedClient(clientName);
              setActiveView('checklist');
            }}
          />
        )}
      </div>
    </>
  );
}
