/* Penanda pengguna online memakai Supabase Realtime Presence.
   Tidak butuh tabel baru di database. */
(function () {
  let channel = null;
  let aktifUserId = null;

  function pasangStyle() {
    if (document.getElementById('online-style')) return;
    const s = document.createElement('style');
    s.id = 'online-style';
    s.textContent = `
      .online-wrap { position: relative; display: inline-flex; align-items: center; }
      .online-btn {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 6px 10px; font-size: 13px; border-radius: 999px;
        cursor: pointer; white-space: nowrap;
      }
      .online-dot {
        width: 8px; height: 8px; border-radius: 50%;
        background: #22c55e; box-shadow: 0 0 0 3px rgba(34,197,94,.2);
        animation: onlinePulse 2s infinite;
      }
      @keyframes onlinePulse {
        0%, 100% { opacity: 1; }
        50% { opacity: .45; }
      }
      .online-list {
        position: absolute; right: 0; top: calc(100% + 6px);
        min-width: 190px; max-height: 240px; overflow-y: auto;
        background: var(--panel, #fff); color: var(--text, #111);
        border: 1px solid rgba(128,128,128,.25); border-radius: 10px;
        padding: 8px 10px; box-shadow: 0 8px 24px rgba(0,0,0,.15);
        z-index: 999; font-size: 13px;
      }
      .online-item {
        display: flex; align-items: center; gap: 8px; padding: 5px 2px;
      }
      .online-item + .online-item { border-top: 1px solid rgba(128,128,128,.12); }
      .online-item .online-dot { animation: none; width: 7px; height: 7px; flex-shrink: 0; }
    `;
    document.head.appendChild(s);
  }

  function ambilNama() {
    const u = typeof user !== 'undefined' ? user : null;
    const meta = u?.user_metadata || {};
    return (
      meta.display_name ||
      meta.name ||
      meta.full_name ||
      (u?.email ? u.email.split('@')[0] : 'Pelajar')
    );
  }

  function esc(teks) {
    return String(teks).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function renderOnline(daftar) {
    const countEl = document.getElementById('onlineCount');
    const listEl = document.getElementById('onlineList');
    if (!countEl || !listEl) return;

    countEl.textContent = daftar.length;
    if (!daftar.length) {
      listEl.innerHTML = '<div class="muted small">Belum ada data...</div>';
      return;
    }

    listEl.innerHTML =
      `<div class="muted small" style="margin-bottom:4px">Sedang online (${daftar.length})</div>` +
      daftar.map(p => {
        const tanda = p.id === String(aktifUserId) ? ' <span class="muted small">(kamu)</span>' : '';
        return `<div class="online-item"><span class="online-dot"></span><span>${esc(p.nama)}${tanda}</span></div>`;
      }).join('');
  }

  function keluarChannel() {
    if (channel && typeof db !== 'undefined') {
      db.removeChannel(channel);
    }
    channel = null;
    aktifUserId = null;
  }

  function mulaiPresence() {
    if (typeof db === 'undefined' || typeof user === 'undefined' || !user?.id) {
      if (channel) keluarChannel();
      return;
    }
    if (aktifUserId === String(user.id) && channel) return;

    keluarChannel();
    aktifUserId = String(user.id);

    channel = db.channel('online-users', {
      config: { presence: { key: aktifUserId } }
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const daftar = Object.entries(state).map(([id, entri]) => ({
          id,
          nama: entri?.[0]?.nama || 'Pelajar'
        }));
        renderOnline(daftar);
      })
      .subscribe(async status => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            nama: ambilNama(),
            online_at: new Date().toISOString()
          });
        }
      });
  }

  // Toggle daftar nama saat tombol diklik
  document.addEventListener('click', e => {
    const btn = e.target.closest('#onlineBtn');
    const list = document.getElementById('onlineList');
    if (!list) return;
    if (btn) {
      list.classList.toggle('hidden');
    } else if (!e.target.closest('.online-wrap')) {
      list.classList.add('hidden');
    }

    if (e.target.closest('#logoutBtn, [data-profile-logout]')) keluarChannel();
  });

  window.addEventListener('beforeunload', keluarChannel);

  // Pasang style dan pantau login/logout otomatis
  pasangStyle();
  setInterval(mulaiPresence, 3000);
  setTimeout(mulaiPresence, 500);
})();