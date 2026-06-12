import React, { useState, useEffect } from 'react';

function App() {
  // --- STATE UNTUK AUTENTIKASI ---
  const [screen, setScreen] = useState('login'); // 'login', 'register', 'dashboard'
  const [userLoggedIn, setUserLoggedIn] = useState(null);
  
  // State Input Form Auth
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // --- STATE UNTUK MENU DASHBOARD ---
  const [activeTab, setActiveTab] = useState('katalog'); // 'katalog', 'profil'

  // --- STATE UNTUK EDIT PROFIL (TERMASUK FOTO UPLOAD) ---
  const [bioInput, setBioInput] = useState('');
  const [statusInput, setStatusInput] = useState('');
  const [avatarInput, setAvatarInput] = useState(''); // Menyimpan data gambar (Base64)

  // Default avatar jika user belum upload foto sama sekali
  const defaultAvatar = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=60';

  // --- STATE UNTUK ANIME ---
  const [movies, setMovies] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [searchQuery, setSearchQuery] = useState('Naruto');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Cek sesi login saat pertama kali aplikasi dibuka
  useEffect(() => {
    const session = localStorage.getItem('currentUser');
    if (session) {
      setUserLoggedIn(session);
      setScreen('dashboard');
      loadProfileData(session);
      fetchMovies('Naruto');
    }
  }, []);

  // Fungsi memuat data profil
  const loadProfileData = (username) => {
    const existingUsers = JSON.parse(localStorage.getItem('usersDatabase')) || [];
    const currentData = existingUsers.find(u => u.username === username);
    if (currentData) {
      setBioInput(currentData.bio || 'Halo! Saya pengguna baru di AnimeExplorer.');
      setStatusInput(currentData.status || 'Anime Lovers');
      setAvatarInput(currentData.avatar || defaultAvatar);
    }
  };

  // --- FUNGSI MERUBAH FILE GAMBAR MENJADI BASE64 (FILE EXPLORER) ---
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validasi ukuran file agar tidak melebihi batas localStorage (maksimal kita set 1.5MB saja)
      if (file.size > 1500000) {
        alert('File terlalu besar! Pilih foto yang ukurannya di bawah 1.5 MB ya.');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        // Hasil konversi gambar ke string teks Base64 disimpan ke state avatar
        setAvatarInput(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- FUNGSI UPDATE PROFIL ---
  const handleUpdateProfile = (e) => {
    e.preventDefault();
    const existingUsers = JSON.parse(localStorage.getItem('usersDatabase')) || [];
    
    const updatedUsers = existingUsers.map(u => {
      if (u.username === userLoggedIn) {
        return { ...u, bio: bioInput, status: statusInput, avatar: avatarInput };
      }
      return u;
    });

    localStorage.setItem('usersDatabase', JSON.stringify(updatedUsers));
    alert('Profil dan Foto dari File Explorer kamu berhasil diperbarui!');
  };

  // --- FUNGSI AUTHENTICATION ---
  const handleRegister = (e) => {
    e.preventDefault();
    if (!usernameInput || !passwordInput) {
      setAuthError('Semua kolom harus diisi!');
      return;
    }
    const existingUsers = JSON.parse(localStorage.getItem('usersDatabase')) || [];
    const isUserExist = existingUsers.some(u => u.username === usernameInput);
    if (isUserExist) {
      setAuthError('Username sudah terdaftar!');
      return;
    }

    const newUser = { 
      username: usernameInput, 
      password: passwordInput,
      bio: 'Halo! Saya pengguna baru di AnimeExplorer.',
      status: 'Anime Lovers',
      avatar: defaultAvatar
    };
    existingUsers.push(newUser);
    localStorage.setItem('usersDatabase', JSON.stringify(existingUsers));

    alert('Registrasi Berhasil! Silakan Login.');
    setAuthError('');
    setScreen('login');
    setPasswordInput('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const existingUsers = JSON.parse(localStorage.getItem('usersDatabase')) || [];
    const validUser = existingUsers.find(u => u.username === usernameInput && u.password === passwordInput);

    if (validUser) {
      localStorage.setItem('currentUser', usernameInput);
      setUserLoggedIn(usernameInput);
      loadProfileData(usernameInput);
      setAuthError('');
      setScreen('dashboard');
      setActiveTab('katalog');
      fetchMovies('Naruto');
    } else {
      setAuthError('Username atau Password salah!');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setUserLoggedIn(null);
    setScreen('login');
  };

  // --- FUNGSI API FETCHING ANIME ---
  const fetchMovies = async (keyword) => {
    if (!keyword.trim()) return;
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`https://api.jikan.moe/v4/anime?q=${keyword}&limit=6`);
      if (!response.ok) throw new Error('Gagal mengambil data dari server');
      const data = await response.json();
      setMovies(data.data || []);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMovies(searchQuery);
    setActiveTab('katalog');
  };

  const toggleWatchlist = (movie) => {
    const sudahAda = watchlist.find(item => item.mal_id === movie.mal_id);
    if (sudahAda) {
      setWatchlist(watchlist.filter(item => item.mal_id !== movie.mal_id));
    } else {
      setWatchlist([...watchlist, movie]);
    }
  };

  // RENDERING HALAMAN LOGIN
  if (screen === 'login') {
    return (
      <div style={styles.authContainer}>
        <div style={styles.authCard}>
          <h2 style={styles.authTitle}>🎬 Masuk ke AnimeExplorer</h2>
          {authError && <p style={styles.errorAlert}>{authError}</p>}
          <form onSubmit={handleLogin} style={styles.authForm}>
            <input type="text" placeholder="Username" value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} style={styles.authInput} />
            <input type="password" placeholder="Password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} style={styles.authInput} />
            <button type="submit" style={styles.authBtnPrimary}>Sign In</button>
          </form>
          <p style={styles.authSwitchText}>Belum punya akun? <span onClick={() => { setScreen('register'); setAuthError(''); }} style={styles.linkText}>Daftar sekarang</span></p>
        </div>
      </div>
    );
  }

  // RENDERING HALAMAN REGISTER
  if (screen === 'register') {
    return (
      <div style={styles.authContainer}>
        <div style={styles.authCard}>
          <h2 style={styles.authTitle}>📝 Buat Akun Baru</h2>
          {authError && <p style={styles.errorAlert}>{authError}</p>}
          <form onSubmit={handleRegister} style={styles.authForm}>
            <input type="text" placeholder="Buat Username" value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} style={styles.authInput} />
            <input type="password" placeholder="Buat Password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} style={styles.authInput} />
            <button type="submit" style={styles.authBtnSuccess}>Daftar Akun</button>
          </form>
          <p style={styles.authSwitchText}>Sudah punya akun? <span onClick={() => { setScreen('login'); setAuthError(''); }} style={styles.linkText}>Log In di sini</span></p>
        </div>
      </div>
    );
  }

  // RENDERING DASHBOARD UTAMA
  return (
    <div style={styles.appContainer}>
      {/* NAVBAR */}
      <header style={styles.header}>
        <h1 style={{ ...styles.logo, cursor: 'pointer' }} onClick={() => setActiveTab('katalog')}>🎬 Anime<span>Explorer</span></h1>
        
        <form onSubmit={handleSearchSubmit} style={styles.searchForm}>
          <input type="text" placeholder="Cari anime..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={styles.searchBar} />
          <button type="submit" style={styles.searchBtn}>Cari</button>
        </form>

        <div style={styles.userInfo}>
          <img src={avatarInput} alt="Avatar" style={styles.navAvatar} onClick={() => setActiveTab('profil')} />
          <span onClick={() => setActiveTab('profil')} style={{ cursor: 'pointer', fontWeight: 'bold' }}>
            {userLoggedIn}
          </span>
          <button onClick={handleLogout} style={styles.logoutBtn}>Keluar</button>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div style={styles.mainLayout}>
        
        {/* SISI KIRI DINAMIS */}
        <section style={styles.catalogSection}>
          
          {/* TAB KATALOG ANIME */}
          {activeTab === 'katalog' && (
            <div>
              <h2 style={styles.sectionTitle}>Hasil Pencarian: "{searchQuery}"</h2>
              {loading && <p style={styles.statusText}>Memuat data...</p>}
              {error && <p style={{ ...styles.statusText, color: '#e74c3c' }}>Error: {error}</p>}
              
              {!loading && !error && (
                <div style={styles.movieGrid}>
                  {movies.map(movie => {
                    const isFavorite = watchlist.some(item => item.mal_id === movie.mal_id);
                    return (
                      <div key={movie.mal_id} style={styles.movieCard}>
                        <img src={movie.images.jpg.image_url} alt={movie.title} style={styles.posterImg} />
                        <div style={styles.cardInfo}>
                          <span style={styles.genreTag}>{movie.type || 'TV'}</span>
                          <h3 style={styles.movieTitle}>{movie.title}</h3>
                          <p style={styles.ratingText}>⭐ {movie.score || 'N/A'}/10</p>
                          <p style={styles.sinopsisText}>{movie.synopsis || 'No synopsis.'}</p>
                          <button onClick={() => toggleWatchlist(movie)} style={{ ...styles.watchlistBtn, backgroundColor: isFavorite ? '#e74c3c' : '#3498db' }}>
                            {isFavorite ? '❌ Hapus Watchlist' : '➕ Tambah Watchlist'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB PROFIL (DENGAN FITUR UPLOAD FILE EXPLORER) */}
          {activeTab === 'profil' && (
            <div style={styles.profileCard}>
              <h2 style={styles.sectionTitle}>⚙️ Pengaturan Profil Saya</h2>
              
              <div style={styles.profileBoxInfo}>
                <img src={avatarInput} alt="Avatar Besar" style={styles.avatarBig} />
                <div>
                  <h3 style={{ margin: '0 0 5px 0' }}>{userLoggedIn}</h3>
                  <p style={{ color: '#e50914', fontWeight: 'bold', margin: '0 0 5px 0' }}>📍 {statusInput}</p>
                  <p style={{ color: '#aaa', fontSize: '14px', margin: 0 }}>"{bioInput}"</p>
                </div>
              </div>

              {/* Form Edit Profil */}
              <form onSubmit={handleUpdateProfile} style={styles.profileForm}>
                
                {/* Bagian Input File Explorer */}
                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Upload Foto dari File Explorer laptop:</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange}
                    style={styles.fileInputStyle}
                  />
                  <small style={{ color: '#888', marginTop: '2px' }}>*Gunakan file gambar (.png, .jpg) ukuran maksimal 1.5MB</small>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Status / Pangkat:</label>
                  <input type="text" value={statusInput} onChange={(e) => setStatusInput(e.target.value)} style={styles.profileInput} />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.formLabel}>Bio Singkat:</label>
                  <textarea value={bioInput} onChange={(e) => setBioInput(e.target.value)} style={styles.profileTextarea} />
                </div>

                <button type="submit" style={styles.authBtnSuccess}>Simpan Perubahan</button>
              </form>
            </div>
          )}

        </section>

        {/* WATCHLIST */}
        <aside style={styles.watchlistSidebar}>
          <h2 style={styles.sectionTitle}>🍿 Watchlist ({watchlist.length})</h2>
          {watchlist.length === 0 ? (
            <p style={styles.emptyWatchlist}>Belum ada daftar yang disimpan.</p>
          ) : (
            <div style={styles.watchlistContainer}>
              {watchlist.map(item => (
                <div key={item.mal_id} style={styles.watchlistItem}>
                  <img src={item.images.jpg.image_url} alt={item.title} style={styles.miniPoster} />
                  <div style={styles.miniInfo}>
                    <h4>{item.title}</h4>
                    <button onClick={() => toggleWatchlist(item)} style={styles.removeMiniBtn}>Hapus</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

// --- STYLE CSS ---
const styles = {
  navAvatar: { width: '35px', height: '35px', borderRadius: '50%', objectFit: 'cover', cursor: 'pointer', border: '2px solid #e50914' },
  fileInputStyle: { padding: '10px', backgroundColor: '#333', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontSize: '13px' },
  
  authContainer: { backgroundColor: '#141414', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: "'Segoe UI', sans-serif" },
  authCard: { backgroundColor: '#1f1f1f', padding: '40px', borderRadius: '10px', boxShadow: '0 4px 20px rgba(0,0,0,0.5)', width: '100%', maxWidth: '360px', textAlign: 'center', color: '#fff' },
  authTitle: { margin: '0 0 20px 0', fontSize: '22px' },
  authForm: { display: 'flex', flexDirection: 'column', gap: '15px' },
  authInput: { padding: '12px', borderRadius: '6px', border: 'none', backgroundColor: '#333', color: '#fff', fontSize: '14px', outline: 'none' },
  authBtnPrimary: { padding: '12px', borderRadius: '6px', border: 'none', backgroundColor: '#e50914', color: '#fff', fontWeight: 'bold', cursor: 'pointer' },
  authBtnSuccess: { padding: '12px 20px', borderRadius: '6px', border: 'none', backgroundColor: '#2ecc71', color: '#fff', fontWeight: 'bold', cursor: 'pointer', alignSelf: 'flex-start' },
  authSwitchText: { marginTop: '20px', fontSize: '13px', color: '#aaa' },
  linkText: { color: '#3498db', cursor: 'pointer', textDecoration: 'underline' },
  errorAlert: { backgroundColor: 'rgba(231, 76, 60, 0.2)', color: '#e74c3c', padding: '10px', borderRadius: '5px', fontSize: '13px', margin: '0 0 15px 0' },
  profileCard: { backgroundColor: '#1f1f1f', padding: '25px', borderRadius: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' },
  profileBoxInfo: { display: 'flex', gap: '20px', alignItems: 'center', backgroundColor: '#2a2a2a', padding: '20px', borderRadius: '8px', marginBottom: '25px' },
  avatarBig: { width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #e50914' },
  profileForm: { display: 'flex', flexDirection: 'column', gap: '15px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
  formLabel: { fontSize: '13px', color: '#ccc' },
  profileInput: { padding: '10px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#333', color: '#fff', fontSize: '14px', outline: 'none' },
  profileTextarea: { padding: '10px', borderRadius: '6px', border: '1px solid #444', backgroundColor: '#333', color: '#fff', fontSize: '14px', outline: 'none', height: '80px', resize: 'none' },
  appContainer: { backgroundColor: '#141414', color: '#ffffff', minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif", margin: 0, paddingBottom: '40px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 5%', backgroundColor: '#090909', boxShadow: '0 4px 10px rgba(0,0,0,0.5)', flexWrap: 'wrap', gap: '15px' },
  logo: { margin: 0, fontSize: '26px', color: '#e50914' },
  searchForm: { display: 'flex', gap: '10px' },
  searchBar: { padding: '10px 20px', borderRadius: '20px', border: 'none', backgroundColor: '#333', color: '#fff', width: '200px', fontSize: '14px', outline: 'none' },
  searchBtn: { backgroundColor: '#e50914', color: 'white', border: 'none', padding: '0 15px', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold' },
  userInfo: { display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px' },
  logoutBtn: { backgroundColor: 'transparent', color: '#aaa', border: '1px solid #aaa', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' },
  mainLayout: { display: 'flex', padding: '30px 5%', gap: '40px', flexWrap: 'wrap' },
  catalogSection: { flex: 3, minWidth: '350px' },
  watchlistSidebar: { flex: 1, minWidth: '280px', backgroundColor: '#1f1f1f', padding: '20px', borderRadius: '12px', height: 'fit-content' },
  sectionTitle: { fontSize: '20px', marginBottom: '20px', borderLeft: '4px solid #e50914', paddingLeft: '10px' },
  movieGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '25px' },
  movieCard: { backgroundColor: '#1f1f1f', borderRadius: '10px', overflow: 'hidden' },
  posterImg: { width: '100%', height: '260px', objectFit: 'cover' },
  cardInfo: { padding: '15px' },
  genreTag: { fontSize: '11px', backgroundColor: '#e50914', padding: '3px 8px', borderRadius: '4px', fontWeight: 'bold' },
  movieTitle: { margin: '10px 0 5px 0', fontSize: '16px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  ratingText: { margin: '0 0 10px 0', color: '#f1c40f', fontWeight: 'bold', fontSize: '13px' },
  sinopsisText: { fontSize: '12px', color: '#ccc', lineHeight: '1.5', height: '55px', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', marginBottom: '15px' },
  watchlistBtn: { width: '100%', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' },
  statusText: { color: '#aaa', fontStyle: 'italic' },
  emptyWatchlist: { color: '#666', fontStyle: 'italic', textAlign: 'center', padding: '20px 0' },
  watchlistContainer: { display: 'flex', flexDirection: 'column', gap: '15px' },
  watchlistItem: { display: 'flex', gap: '12px', alignItems: 'center', backgroundColor: '#2a2a2a', padding: '10px', borderRadius: '6px' },
  miniPoster: { width: '45px', height: '60px', objectFit: 'cover', borderRadius: '4px' },
  miniInfo: { flex: 1, overflow: 'hidden', '& h4': { margin: 0, fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } },
  removeMiniBtn: { backgroundColor: 'transparent', color: '#e74c3c', border: '1px solid #e74c3c', borderRadius: '4px', padding: '2px 6px', cursor: 'pointer', fontSize: '10px', marginTop: '4px' }
};

export default App;