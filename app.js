// === 데이터 관리 (localStorage) ===
function getPosts() {
  return JSON.parse(localStorage.getItem('class_posts') || '[]');
}
function savePosts(posts) {
  localStorage.setItem('class_posts', JSON.stringify(posts));
}
function getPhotos() {
  return JSON.parse(localStorage.getItem('class_photos') || '[]');
}
function savePhotos(photos) {
  localStorage.setItem('class_photos', JSON.stringify(photos));
}

// === 네비게이션 ===
function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelector('[data-page="' + page + '"]').classList.add('active');
  if (page === 'home') renderHome();
  if (page === 'board') renderBoard();
  if (page === 'gallery') renderGallery();
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => navigateTo(btn.dataset.page));
});

// === 유틸 ===
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}
function formatDate(ts) {
  const d = new Date(ts);
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
  const h = d.getHours(), min = String(d.getMinutes()).padStart(2, '0');
  return y + '.' + m + '.' + day + ' ' + h + ':' + min;
}
function isToday(ts) {
  const d = new Date(ts), now = new Date();
  return d.toDateString() === now.toDateString();
}
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// === 토스트 알림 ===
function showToast(message, type) {
  type = type || 'info';
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast toast-' + type;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => { if (toast.parentNode) toast.remove(); }, 3000);
}

// === 홈 페이지 렌더링 ===
function renderHome() {
  const posts = getPosts();
  const photos = getPhotos();
  document.getElementById('stat-posts').textContent = posts.length;
  document.getElementById('stat-photos').textContent = photos.length;
  document.getElementById('stat-today').textContent = posts.filter(p => isToday(p.createdAt)).length;

  const recentContainer = document.getElementById('recent-posts');
  const noRecent = document.getElementById('no-recent-posts');
  const recent = posts.slice(0, 6);

  if (recent.length === 0) {
    recentContainer.style.display = 'none';
    noRecent.style.display = 'block';
  } else {
    recentContainer.style.display = 'grid';
    noRecent.style.display = 'none';
    recentContainer.innerHTML = recent.map(post => {
      const thumb = post.images && post.images.length > 0
        ? '<img class="post-card-thumb" src="' + post.images[0] + '" alt="썸네일">'
        : '';
      return '<div class="post-card" onclick="openDetailModal(\'' + post.id + '\')">' +
        '<div class="post-card-body">' +
          '<div class="post-card-title">' + escapeHtml(post.title) + '</div>' +
          '<div class="post-card-preview">' + escapeHtml(post.content) + '</div>' +
          '<div class="post-card-meta">' +
            '<span>👤 ' + escapeHtml(post.author) + '</span>' +
            '<span>📅 ' + formatDate(post.createdAt) + '</span>' +
          '</div>' +
        '</div>' + thumb +
      '</div>';
    }).join('');
  }
}

// === 게시판 렌더링 ===
function renderBoard() {
  const posts = getPosts();
  const keyword = (document.getElementById('search-input').value || '').toLowerCase();
  const filtered = keyword
    ? posts.filter(p => p.title.toLowerCase().includes(keyword) || p.content.toLowerCase().includes(keyword) || p.author.toLowerCase().includes(keyword))
    : posts;

  const listEl = document.getElementById('posts-list');
  const noEl = document.getElementById('no-posts');
  const clearBtn = document.getElementById('btn-clear-search');
  clearBtn.style.display = keyword ? 'block' : 'none';

  if (filtered.length === 0) {
    listEl.innerHTML = '';
    noEl.style.display = 'block';
  } else {
    noEl.style.display = 'none';
    listEl.innerHTML = filtered.map(post => {
      const thumb = post.images && post.images.length > 0
        ? '<img class="post-card-thumb" src="' + post.images[0] + '" alt="썸네일">'
        : '';
      return '<div class="post-card" onclick="openDetailModal(\'' + post.id + '\')">' +
        '<div class="post-card-body">' +
          '<div class="post-card-title">' + escapeHtml(post.title) + '</div>' +
          '<div class="post-card-preview">' + escapeHtml(post.content) + '</div>' +
          '<div class="post-card-meta">' +
            '<span>👤 ' + escapeHtml(post.author) + '</span>' +
            '<span>📅 ' + formatDate(post.createdAt) + '</span>' +
            (post.images && post.images.length > 0 ? '<span>📷 ' + post.images.length + '</span>' : '') +
          '</div>' +
        '</div>' + thumb +
        '<div class="post-card-actions">' +
          '<button class="btn-icon" title="수정" onclick="event.stopPropagation(); editPost(\'' + post.id + '\')">✏️</button>' +
          '<button class="btn-icon" title="삭제" onclick="event.stopPropagation(); requestDeletePost(\'' + post.id + '\')">🗑️</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }
}

function filterPosts() { renderBoard(); }
function clearSearch() {
  document.getElementById('search-input').value = '';
  renderBoard();
}

// === 갤러리 렌더링 ===
function renderGallery() {
  const photos = getPhotos();
  const gridEl = document.getElementById('gallery-grid');
  const noEl = document.getElementById('no-photos');

  if (photos.length === 0) {
    gridEl.innerHTML = '';
    noEl.style.display = 'block';
  } else {
    noEl.style.display = 'none';
    gridEl.innerHTML = photos.map((photo, idx) => {
      return '<div class="gallery-item" onclick="openLightbox(' + idx + ')">' +
        '<img src="' + photo.src + '" alt="' + escapeHtml(photo.caption || '사진') + '" loading="lazy">' +
        '<div class="gallery-item-overlay">' +
          '<div class="gallery-item-caption">' + escapeHtml(photo.caption || '') + '</div>' +
          '<div class="gallery-item-meta">👤 ' + escapeHtml(photo.author) + ' · ' + formatDate(photo.createdAt) + '</div>' +
        '</div>' +
        '<button class="gallery-item-delete" onclick="event.stopPropagation(); requestDeletePhoto(\'' + photo.id + '\')" title="삭제">✕</button>' +
      '</div>';
    }).join('');
  }
}

// === 글쓰기 모달 ===
let postImageFiles = [];

function openPostModal(editId) {
  const modal = document.getElementById('post-modal');
  const form = document.getElementById('post-form');
  const titleEl = document.getElementById('post-modal-title');
  const submitBtn = document.getElementById('post-submit-btn');
  form.reset();
  document.getElementById('post-image-preview').innerHTML = '';
  postImageFiles = [];

  if (editId) {
    const post = getPosts().find(p => p.id === editId);
    if (!post) return;
    titleEl.textContent = '✏️ 글 수정';
    submitBtn.textContent = '수정하기';
    document.getElementById('post-edit-id').value = editId;
    document.getElementById('post-author').value = post.author;
    document.getElementById('post-title').value = post.title;
    document.getElementById('post-content').value = post.content;
    if (post.images && post.images.length > 0) {
      postImageFiles = post.images.map(src => ({ src: src, isExisting: true }));
      renderPostImagePreviews();
    }
  } else {
    titleEl.textContent = '✏️ 새 글 작성';
    submitBtn.textContent = '작성하기';
    document.getElementById('post-edit-id').value = '';
  }
  modal.classList.add('open');
}

function closePostModal() {
  document.getElementById('post-modal').classList.remove('open');
}

function handlePostImagePreview(event) {
  const files = Array.from(event.target.files);
  if (postImageFiles.length + files.length > 5) {
    showToast('사진은 최대 5장까지 첨부할 수 있습니다.', 'error');
    return;
  }
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = function(e) {
      postImageFiles.push({ src: e.target.result, isExisting: false });
      renderPostImagePreviews();
    };
    reader.readAsDataURL(file);
  });
  event.target.value = '';
}

function renderPostImagePreviews() {
  const container = document.getElementById('post-image-preview');
  container.innerHTML = postImageFiles.map((img, i) => {
    return '<div class="image-preview-item">' +
      '<img src="' + img.src + '" alt="미리보기">' +
      '<button type="button" class="image-preview-remove" onclick="removePostImage(' + i + ')">✕</button>' +
    '</div>';
  }).join('');
}

function removePostImage(index) {
  postImageFiles.splice(index, 1);
  renderPostImagePreviews();
}

function handlePostSubmit(event) {
  event.preventDefault();
  const editId = document.getElementById('post-edit-id').value;
  const author = document.getElementById('post-author').value.trim();
  const title = document.getElementById('post-title').value.trim();
  const content = document.getElementById('post-content').value.trim();
  const images = postImageFiles.map(f => f.src);
  const posts = getPosts();

  if (editId) {
    const idx = posts.findIndex(p => p.id === editId);
    if (idx !== -1) {
      posts[idx].author = author;
      posts[idx].title = title;
      posts[idx].content = content;
      posts[idx].images = images;
      posts[idx].updatedAt = Date.now();
    }
    showToast('글이 수정되었습니다.', 'success');
  } else {
    posts.unshift({
      id: generateId(),
      author: author,
      title: title,
      content: content,
      images: images,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    showToast('글이 작성되었습니다.', 'success');
  }

  savePosts(posts);
  closePostModal();
  renderBoard();
  renderHome();
}

function editPost(id) {
  openPostModal(id);
}

// === 삭제 ===
let deleteTarget = { type: '', id: '' };

function requestDeletePost(id) {
  deleteTarget = { type: 'post', id: id };
  document.getElementById('confirm-modal').classList.add('open');
}
function requestDeletePhoto(id) {
  deleteTarget = { type: 'photo', id: id };
  document.getElementById('confirm-modal').classList.add('open');
}
function cancelDelete() {
  deleteTarget = { type: '', id: '' };
  document.getElementById('confirm-modal').classList.remove('open');
}
function confirmDelete() {
  if (deleteTarget.type === 'post') {
    let posts = getPosts().filter(p => p.id !== deleteTarget.id);
    savePosts(posts);
    showToast('게시글이 삭제되었습니다.', 'success');
    closeDetailModal();
    renderBoard();
    renderHome();
  } else if (deleteTarget.type === 'photo') {
    let photos = getPhotos().filter(p => p.id !== deleteTarget.id);
    savePhotos(photos);
    showToast('사진이 삭제되었습니다.', 'success');
    renderGallery();
    renderHome();
  }
  cancelDelete();
}

// === 게시글 상세 ===
let currentDetailId = '';

function openDetailModal(id) {
  const post = getPosts().find(p => p.id === id);
  if (!post) return;
  currentDetailId = id;
  document.getElementById('detail-title').textContent = post.title;
  document.getElementById('detail-content').textContent = post.content;
  document.getElementById('detail-author').textContent = '👤 ' + post.author;
  document.getElementById('detail-date').textContent = '📅 ' + formatDate(post.createdAt);

  const imagesEl = document.getElementById('detail-images');
  if (post.images && post.images.length > 0) {
    imagesEl.innerHTML = post.images.map((src, i) => {
      return '<img src="' + src + '" alt="첨부 사진" onclick="openLightboxFromDetail(' + i + ')">';
    }).join('');
    imagesEl.style.display = 'grid';
  } else {
    imagesEl.innerHTML = '';
    imagesEl.style.display = 'none';
  }

  document.getElementById('post-detail-modal').classList.add('open');
}

function closeDetailModal() {
  document.getElementById('post-detail-modal').classList.remove('open');
  currentDetailId = '';
}

function editFromDetail() {
  closeDetailModal();
  editPost(currentDetailId);
}
function deleteFromDetail() {
  requestDeletePost(currentDetailId);
}

// === 사진 업로드 모달 ===
let photoFiles = [];

function openPhotoModal() {
  document.getElementById('photo-form').reset();
  document.getElementById('photo-file-preview').innerHTML = '';
  photoFiles = [];
  document.getElementById('photo-modal').classList.add('open');
}
function closePhotoModal() {
  document.getElementById('photo-modal').classList.remove('open');
}

function handlePhotoFilePreview(event) {
  const files = Array.from(event.target.files);
  if (photoFiles.length + files.length > 10) {
    showToast('사진은 최대 10장까지 업로드할 수 있습니다.', 'error');
    return;
  }
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = function(e) {
      photoFiles.push(e.target.result);
      renderPhotoFilePreviews();
    };
    reader.readAsDataURL(file);
  });
  event.target.value = '';
}

function renderPhotoFilePreviews() {
  const container = document.getElementById('photo-file-preview');
  container.innerHTML = photoFiles.map((src, i) => {
    return '<div class="image-preview-item">' +
      '<img src="' + src + '" alt="미리보기">' +
      '<button type="button" class="image-preview-remove" onclick="removePhotoFile(' + i + ')">✕</button>' +
    '</div>';
  }).join('');
}

function removePhotoFile(index) {
  photoFiles.splice(index, 1);
  renderPhotoFilePreviews();
}

function handlePhotoSubmit(event) {
  event.preventDefault();
  if (photoFiles.length === 0) {
    showToast('사진을 선택해주세요.', 'error');
    return;
  }
  const author = document.getElementById('photo-author').value.trim();
  const caption = document.getElementById('photo-caption').value.trim();
  const photos = getPhotos();

  photoFiles.forEach(src => {
    photos.unshift({
      id: generateId(),
      author: author,
      caption: caption,
      src: src,
      createdAt: Date.now()
    });
  });

  savePhotos(photos);
  closePhotoModal();
  showToast(photoFiles.length + '장의 사진이 업로드되었습니다.', 'success');
  renderGallery();
  renderHome();
}

// === 라이트박스 ===
let lightboxImages = [];
let lightboxIndex = 0;

function openLightbox(index) {
  const photos = getPhotos();
  lightboxImages = photos.map(p => ({ src: p.src, caption: p.caption || '' }));
  lightboxIndex = index;
  showLightboxImage();
  document.getElementById('lightbox').classList.add('open');
}

function openLightboxFromDetail(index) {
  const post = getPosts().find(p => p.id === currentDetailId);
  if (!post || !post.images) return;
  lightboxImages = post.images.map(src => ({ src: src, caption: '' }));
  lightboxIndex = index;
  showLightboxImage();
  document.getElementById('lightbox').classList.add('open');
}

function showLightboxImage() {
  if (lightboxImages.length === 0) return;
  document.getElementById('lightbox-image').src = lightboxImages[lightboxIndex].src;
  document.getElementById('lightbox-caption').textContent = lightboxImages[lightboxIndex].caption;
  document.getElementById('lightbox-prev-btn').style.display = lightboxIndex > 0 ? 'flex' : 'none';
  document.getElementById('lightbox-next-btn').style.display = lightboxIndex < lightboxImages.length - 1 ? 'flex' : 'none';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
}
function prevLightboxImage() {
  if (lightboxIndex > 0) { lightboxIndex--; showLightboxImage(); }
}
function nextLightboxImage() {
  if (lightboxIndex < lightboxImages.length - 1) { lightboxIndex++; showLightboxImage(); }
}

// === 모달 오버레이 클릭 닫기 ===
function closeModalOnOverlay(event, modalId) {
  if (event.target === event.currentTarget) {
    document.getElementById(modalId).classList.remove('open');
  }
}

// === 키보드 이벤트 ===
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    closeLightbox();
  }
  if (document.getElementById('lightbox').classList.contains('open')) {
    if (e.key === 'ArrowLeft') prevLightboxImage();
    if (e.key === 'ArrowRight') nextLightboxImage();
  }
});

// === 초기화 ===
renderHome();
