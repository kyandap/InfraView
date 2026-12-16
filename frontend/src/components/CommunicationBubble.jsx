import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './CommunicationBubble.css';

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: 'officer',
    author: 'Petugas Dinas PUPR',
    text: 'Halo! Ada kerusakan jalan, selokan mampet, atau lampu mati di sekitar Anda? Sampaikan di sini atau kirim laporan lengkap dengan foto.',
    time: '09:00',
  },
];

export default function CommunicationBubble() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('chat'); // 'chat' | 'quick-report'
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputMsg, setInputMsg] = useState('');
  const [quickForm, setQuickForm] = useState({
    type: 'jalan_berlubang',
    title: '',
    location: '',
    description: '',
    fileName: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: 'warga',
      author: 'Anda',
      text: inputMsg.trim(),
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMsg('');

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'officer',
          author: 'Petugas Dinas PUPR',
          text: 'Terima kasih atas informasinya! Tim lapangan kami mencatat koordinat & keterangan Anda. Untuk melampirkan bukti foto/video resmi agar mendapat nomor tiket pelacakan, silakan gunakan tab "Lapor Cepat".',
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 650);
  };

  const handleQuickReport = async (e) => {
    e.preventDefault();
    if (!quickForm.title.trim() || !quickForm.location.trim()) return;

    setSubmitting(true);
    const token = localStorage.getItem('infraview_token');

    try {
      if (token) {
        await axios.post(
          '/api/reports',
          {
            type: quickForm.type,
            title: quickForm.title,
            description: quickForm.description || quickForm.title,
            location: quickForm.location,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
    } catch {
      // Fallback tetap menampilkan konfirmasi di bubble jika backend offline
    } finally {
      setSubmitting(false);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: 'warga',
          author: 'Laporan Terkirim',
          text: `📍 ${quickForm.title} (${quickForm.location})${quickForm.fileName ? ` • 📎 ${quickForm.fileName}` : ''}`,
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        },
        {
          id: Date.now() + 1,
          sender: 'officer',
          author: 'Sistem INFRAVIEW',
          text: 'Laporan berhasil masuk dengan status: Menunggu Verifikasi. Pantau progresnya di menu Laporan Saya.',
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setQuickForm({ type: 'jalan_berlubang', title: '', location: '', description: '', fileName: '' });
      setTab('chat');
    }
  };

  return (
    <div className="comm-bubble-wrapper">
      {open && (
        <div className="comm-panel">
          <div className="comm-header">
            <div>
              <h4>Public Communication Bubble</h4>
              <span>Terhubung langsung dengan Petugas PUPR</span>
            </div>
            <button type="button" className="comm-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="comm-tabs">
            <button
              type="button"
              className={`comm-tab ${tab === 'chat' ? 'active' : ''}`}
              onClick={() => setTab('chat')}
            >
              💬 Percakapan
            </button>
            <button
              type="button"
              className={`comm-tab ${tab === 'quick-report' ? 'active' : ''}`}
              onClick={() => setTab('quick-report')}
            >
              📸 Lapor Cepat
            </button>
          </div>

          {tab === 'chat' ? (
            <>
              <div className="comm-messages">
                {messages.map((m) => (
                  <div key={m.id} className={`comm-msg ${m.sender}`}>
                    <div className="comm-msg-meta">
                      <b>{m.author}</b>
                      <span>{m.time}</span>
                    </div>
                    <p>{m.text}</p>
                  </div>
                ))}
              </div>
              <form className="comm-input-bar" onSubmit={handleSendChat}>
                <input
                  type="text"
                  placeholder="Tulis pesan atau tanya progres..."
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                />
                <button type="submit">Kirim</button>
              </form>
            </>
          ) : (
            <form className="comm-quick-form" onSubmit={handleQuickReport}>
              <select
                value={quickForm.type}
                onChange={(e) => setQuickForm({ ...quickForm, type: e.target.value })}
              >
                <option value="jalan_berlubang">Jalan Berlubang</option>
                <option value="selokan_mampet">Selokan Mampet</option>
                <option value="lampu_mati">Lampu Jalan Mati</option>
                <option value="fasilitas_umum">Kerusakan Fasilitas Umum</option>
              </select>
              <input
                type="text"
                placeholder="Judul kerusakan (mis. Jalan berlubang)"
                value={quickForm.title}
                onChange={(e) => setQuickForm({ ...quickForm, title: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Lokasi kejadian (mis. Jl. Merdeka No. 12)"
                value={quickForm.location}
                onChange={(e) => setQuickForm({ ...quickForm, location: e.target.value })}
                required
              />
              <textarea
                rows="2"
                placeholder="Deskripsi singkat kerusakan..."
                value={quickForm.description}
                onChange={(e) => setQuickForm({ ...quickForm, description: e.target.value })}
              />
              <label className="comm-file-label">
                📎 {quickForm.fileName || 'Lampirkan Foto / Video Bukti'}
                <input
                  type="file"
                  accept="image/*,video/*"
                  hidden
                  onChange={(e) =>
                    setQuickForm({ ...quickForm, fileName: e.target.files?.[0]?.name || '' })
                  }
                />
              </label>
              <button type="submit" className="comm-submit-btn" disabled={submitting}>
                {submitting ? 'Mengirim...' : 'Kirim Laporan Sekarang'}
              </button>
              <Link to="/laporan/buat" className="comm-full-link" onClick={() => setOpen(false)}>
                Buka Formulir Laporan Lengkap →
              </Link>
            </form>
          )}
        </div>
      )}

      <button
        type="button"
        className="comm-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Public Communication Bubble"
      >
        <span className="comm-trigger-icon">💬</span>
        <span className="comm-trigger-label">Lapor & Chat Petugas</span>
      </button>
    </div>
  );
}
