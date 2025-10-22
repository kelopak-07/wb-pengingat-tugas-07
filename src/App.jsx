import { useState, useEffect } from 'react';
import './App.css';

function App() {
  // === STATE (Tidak ada perubahan di sini) ===
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('tasks');
    return savedTasks ? JSON.parse(savedTasks) : [];
  });
  const [inputTask, setInputTask] = useState('');
  const [deadline, setDeadline] = useState('');

  // === EFEK SAMPING (Side Effect) ===
  // Efek untuk menyimpan ke localStorage (tetap sama)
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // ====================================================================
  // === EFEK BARU UNTUK ALARM PENGINGAT ===
  // Berjalan hanya satu kali saat aplikasi pertama dimuat
  useEffect(() => {
    const tasksDueSoon = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset waktu untuk perbandingan tanggal

    tasks.forEach(task => {
      if (!task.deadline) return;

      const deadlineDate = new Date(task.deadline);
      deadlineDate.setHours(0, 0, 0, 0);

      const timeDiff = deadlineDate.getTime() - today.getTime();
      const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

      // Jika tenggat 2 hari lagi atau kurang (tapi belum lewat)
      if (dayDiff >= 0 && dayDiff <= 2) {
        tasksDueSoon.push(task.text);
      }
    });

    // Jika ada tugas yang akan tenggat, tampilkan alarm
    if (tasksDueSoon.length > 0) {
      alert(
        `⏰ PENGINGAT TUGAS! ⏰\n\nAnda memiliki ${tasksDueSoon.length} tugas yang akan segera tenggat:\n\n- ${tasksDueSoon.join('\n- ')}`
      );
    }
  }, []); // <-- Dependency array kosong berarti hanya berjalan sekali saat mount
  // ====================================================================


  // === FUNGSI (Tidak ada perubahan di sini) ===
  const handleAddTask = (e) => {
    e.preventDefault();
    if (inputTask.trim() === '' || deadline === '') {
      alert('Harap isi nama tugas dan tanggal tenggat!');
      return;
    }
    const newTask = { id: Date.now(), text: inputTask, deadline: deadline };
    setTasks([...tasks, newTask]);
    setInputTask('');
    setDeadline('');
  };

  const handleDeleteTask = (idToDelete) => {
    const updatedTasks = tasks.filter((task) => task.id !== idToDelete);
    setTasks(updatedTasks);
  };

  const getTaskClassName = (taskDeadline) => {
    if (!taskDeadline) return '';
    const today = new Date();
    const deadlineDate = new Date(taskDeadline);
    today.setHours(0, 0, 0, 0);
    deadlineDate.setHours(0, 0, 0, 0);
    const timeDiff = deadlineDate.getTime() - today.getTime();
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    if (dayDiff <= 2 && dayDiff >= 0) return 'task-due-soon';
    if (dayDiff < 0) return 'task-overdue';
    return '';
  };

  // === TAMPILAN (Tidak ada perubahan di sini, hanya judul) ===
  return (
    <>
      <h1>Aplikasi Pengingat Tugas</h1>

      <form onSubmit={handleAddTask} className="task-form">
        <input
          type="text"
          placeholder="Ketik tugas baru..."
          value={inputTask}
          onChange={(e) => setInputTask(e.target.value)}
        />
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
        />
        <button type="submit">Tambah Tugas</button>
      </form>

      <ul className="task-list">
        {tasks.length === 0 ? (
          <p>Belum ada tugas. Silakan tambahkan!</p>
        ) : (
          tasks.map((task) => (
            <li key={task.id} className={getTaskClassName(task.deadline)}>
              <div className="task-content">
                <span className="task-text">{task.text}</span>
                <span className="task-deadline">
                  Tenggat: {new Date(task.deadline).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              </div>
              <button className="delete-btn" onClick={() => handleDeleteTask(task.id)}>
                Hapus
              </button>
            </li>
          ))
        )}
      </ul>
    </>
  );
}

export default App;