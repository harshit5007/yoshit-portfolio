const DATA_KEY = 'yoshit_projects_v2';

// type: 'image' | 'video'
// For video: ytUrl = YouTube link, ytThumb = thumbnail url (auto-fetched from YT)
const DEFAULT_PROJECTS = [
  {id:1,title:'Bold Brand Identity',category:'Branding',type:'image',img:'',color:'#182332',tags:['Branding','Logo','Identity'],description:'Complete visual identity system including logo, color palette, typography, and brand guidelines for a modern startup.',year:'2024'},
  {id:2,title:'Product Ad — TechGear',category:'Advertisement',type:'image',img:'',color:'#390b1a',tags:['Advertising','Product','Print'],description:'Eye-catching product advertisement design for a consumer electronics brand, optimized for both digital and print formats.',year:'2024'},
  {id:3,title:'Commercial Video Edit',category:'Video Editing',type:'video',img:'',ytUrl:'https://www.youtube.com/watch?v=dQw4w9WgXcQ',ytThumb:'',color:'#0b5fd0',tags:['Commercial','Video','Editing'],description:'High-energy commercial video edit with color grading, motion graphics, and sound design for a lifestyle brand.',year:'2024'},
  {id:4,title:'UGC Product Reel',category:'Video Editing',type:'video',img:'',ytUrl:'https://www.youtube.com/watch?v=dQw4w9WgXcQ',ytThumb:'',color:'#5b1689',tags:['UGC','Reel','Product'],description:'Authentic UGC-style product video showcasing a skincare item — natural cuts, voiceover, and trending audio.',year:'2023'},
  {id:5,title:'Packaging Design',category:'Branding',type:'image',img:'',color:'#3b8a2e',tags:['Packaging','Print','Branding'],description:'Premium packaging design for an artisan food brand, featuring custom illustration and clean typographic hierarchy.',year:'2023'},
  {id:6,title:'Social Media Campaign',category:'Advertisement',type:'image',img:'',color:'#25a8ef',tags:['Social','Digital','Ads'],description:'Complete social media ad campaign suite — feed posts, stories, and reels templates aligned with the brand identity.',year:'2023'},
];

function getProjects(){try{const r=localStorage.getItem(DATA_KEY);return r?JSON.parse(r):DEFAULT_PROJECTS}catch{return DEFAULT_PROJECTS}}
function saveProjects(p){localStorage.setItem(DATA_KEY,JSON.stringify(p))}
function addProject(p){const all=getProjects();p.id=Date.now();all.push(p);saveProjects(all);return p}
function updateProject(id,data){const all=getProjects();const i=all.findIndex(p=>p.id==id);if(i!==-1){all[i]={...all[i],...data};saveProjects(all);return true}return false}
function deleteProject(id){saveProjects(getProjects().filter(p=>p.id!=id))}

// Photos of a project (up to 4). Old projects that only have one `img` still work.
function getProjectImages(p){
  if(p && Array.isArray(p.images) && p.images.length) return p.images;
  return (p && p.img) ? [p.img] : [];
}

// Extract YouTube video ID from any YouTube URL
function getYtId(url){
  if(!url)return null;
  const m=url.match(/(?:v=|youtu\.be\/|\/embed\/|\/shorts\/)([a-zA-Z0-9_-]{11})/);
  return m?m[1]:null;
}
// Get YouTube thumbnail URL
function getYtThumb(url){
  const id=getYtId(url);
  return id?`https://img.youtube.com/vi/${id}/maxresdefault.jpg`:null;
}

if(!localStorage.getItem(DATA_KEY))saveProjects(DEFAULT_PROJECTS);