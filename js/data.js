// ─────────────────────────────────────────────────────────────
//  DATA LAYER
//  Projects live online in Supabase (free):
//    • table  "projects"   → title, description, photo links, ...
//    • bucket "portfolio"  → the photo files themselves
//  Until js/config.js is filled in, the site shows the demo projects below.
// ─────────────────────────────────────────────────────────────
const CFG = window.PORTFOLIO_CONFIG || {};
const BUCKET = CFG.BUCKET || 'portfolio';
const IS_CONFIGURED = !!(CFG.SUPABASE_URL && CFG.SUPABASE_KEY && window.supabase);
const db = IS_CONFIGURED ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY) : null;

// Demo projects (only shown while Supabase is not connected yet)
const DEFAULT_PROJECTS = [
  {id:1,title:'Bold Brand Identity',category:'Branding',type:'image',img:'',color:'#182332',tags:['Branding','Logo','Identity'],description:'Complete visual identity system including logo, color palette, typography, and brand guidelines for a modern startup.',year:'2024'},
  {id:2,title:'Product Ad — TechGear',category:'Advertisement',type:'image',img:'',color:'#390b1a',tags:['Advertising','Product','Print'],description:'Eye-catching product advertisement design for a consumer electronics brand, optimized for both digital and print formats.',year:'2024'},
  {id:3,title:'Commercial Video Edit',category:'Video Editing',type:'video',img:'',ytUrl:'https://www.youtube.com/watch?v=dQw4w9WgXcQ',ytThumb:'',color:'#0b5fd0',tags:['Commercial','Video','Editing'],description:'High-energy commercial video edit with color grading, motion graphics, and sound design for a lifestyle brand.',year:'2024'},
  {id:4,title:'UGC Product Reel',category:'Video Editing',type:'video',img:'',ytUrl:'https://www.youtube.com/watch?v=dQw4w9WgXcQ',ytThumb:'',color:'#5b1689',tags:['UGC','Reel','Product'],description:'Authentic UGC-style product video showcasing a skincare item — natural cuts, voiceover, and trending audio.',year:'2023'},
  {id:5,title:'Packaging Design',category:'Branding',type:'image',img:'',color:'#3b8a2e',tags:['Packaging','Print','Branding'],description:'Premium packaging design for an artisan food brand, featuring custom illustration and clean typographic hierarchy.',year:'2023'},
  {id:6,title:'Social Media Campaign',category:'Advertisement',type:'image',img:'',color:'#25a8ef',tags:['Social','Digital','Ads'],description:'Complete social media ad campaign suite — feed posts, stories, and reels templates aligned with the brand identity.',year:'2023'},
];

// ── row <-> project mapping ──
function fromRow(r){
  const images = Array.isArray(r.images) ? r.images : [];
  return {
    id: r.id, title: r.title, description: r.description || '', category: r.category || '',
    year: r.year || '', color: r.color || '#182332', tags: r.tags || [], type: r.type || 'image',
    images, img: r.img || images[0] || '', ytUrl: r.yt_url || ''
  };
}
function toRow(p){
  return {
    title: p.title, description: p.description, category: p.category, year: p.year, color: p.color,
    tags: p.tags || [], type: p.type, images: p.images || [], img: p.img || '', yt_url: p.ytUrl || ''
  };
}

// ── projects (async) ──
async function getProjects(){
  if(!IS_CONFIGURED) return DEFAULT_PROJECTS;
  const { data, error } = await db.from('projects').select('*').order('created_at', { ascending: false });
  if(error) throw error;
  return data.map(fromRow);
}
async function addProject(p){
  const { data, error } = await db.from('projects').insert(toRow(p)).select().single();
  if(error) throw error;
  return fromRow(data);
}
async function updateProject(id, p){
  const { data, error } = await db.from('projects').update(toRow(p)).eq('id', id).select();
  if(error) throw error;
  if(!data || !data.length) throw new Error('Not allowed — is the admin email in supabase-setup.sql the same one you logged in with?');
}
async function deleteProject(id){
  const { data, error } = await db.from('projects').delete().eq('id', id).select();
  if(error) throw error;
  if(!data || !data.length) throw new Error('Not allowed — is the admin email in supabase-setup.sql the same one you logged in with?');
}

// ── photos (Supabase Storage) ──
async function uploadImage(blob){
  const type = blob.type || 'image/jpeg';
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  const path = 'projects/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
  const { error } = await db.storage.from(BUCKET).upload(path, blob, { contentType: type, cacheControl: '31536000', upsert: false });
  if(error) throw error;
  return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
function storagePathFromUrl(url){
  const marker = '/storage/v1/object/public/' + BUCKET + '/';
  const i = (url || '').indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}
async function deleteImages(urls){
  const paths = (urls || []).map(storagePathFromUrl).filter(Boolean);
  if(!paths.length) return;
  await db.storage.from(BUCKET).remove(paths);   // best effort
}

// ── helpers ──
// Photos of a project (up to 4). Older projects that only have one `img` still work.
function getProjectImages(p){
  if(p && Array.isArray(p.images) && p.images.length) return p.images;
  return (p && p.img) ? [p.img] : [];
}
// Extract YouTube video ID from any YouTube URL
function getYtId(url){
  if(!url) return null;
  const m = url.match(/(?:v=|youtu\.be\/|\/embed\/|\/shorts\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}
function getYtThumb(url){
  const id = getYtId(url);
  return id ? 'https://img.youtube.com/vi/' + id + '/maxresdefault.jpg' : null;
}
