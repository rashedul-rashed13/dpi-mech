@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=Hind+Siliguri:wght@400;500;600;700&display=swap');

:root {
  --green:#103e35; --green-dark:#092c26; --green-light:#176052;
  --gold:#c9a646; --gold-light:#e5cf82; --white:#fff;
  --light:#f5f7f6; --gray:#666; --dark:#222;
  --shadow:0 5px 20px rgba(0,0,0,.10);
}
*{margin:0;padding:0;box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:190px}
body{font-family:'Poppins','Hind Siliguri',sans-serif;color:var(--dark);background:#fff;line-height:1.6;overflow-x:hidden}
body.modal-open{overflow:hidden}
a{text-decoration:none;color:inherit}
img{max-width:100%;display:block}
button{font-family:inherit;cursor:pointer}
[hidden]{display:none!important}

/* HEADER */
.site-header{position:relative;width:100%;z-index:1000;background:#fff;box-shadow:0 3px 15px rgba(0,0,0,.12)}
.header{width:100%;min-height:115px;padding:10px 3%;display:grid;grid-template-columns:95px minmax(0,1fr) 95px;align-items:center;gap:12px;background:#fff;border-bottom:4px solid var(--gold)}
.header-logo{width:90px;height:90px;aspect-ratio:1;display:flex;justify-content:center;align-items:center;margin:auto;padding:4px;border-radius:50%;overflow:hidden;flex-shrink:0;background:#fff;border:2px solid var(--gold)}
.header-logo img{width:100%;height:100%;object-fit:contain;border-radius:50%}
.header-title{text-align:center;min-width:0;padding:0 5px}
.header-title h1{color:var(--green);font-size:clamp(20px,3vw,32px);font-weight:800;line-height:1.25}
.header-title p{color:#555;font-size:15px;font-weight:600;margin-top:5px}
.header-title span{display:block;color:var(--gold);font-size:13px;font-weight:700;margin-top:6px}

/* NAVIGATION */
.navbar{width:100%;min-height:50px;background:var(--green);display:flex;align-items:center;justify-content:center;padding:0 2%;position:relative}
.nav-menu{display:flex;align-items:center;justify-content:center;gap:3px;list-style:none}
.nav-menu li{position:relative}
.nav-menu li a,.nav-menu li button{display:block;padding:15px 10px;color:#fff;background:transparent;border:0;font-size:12px;font-weight:500;white-space:nowrap;transition:.3s}
.nav-menu li a:hover,.nav-menu li button:hover{color:var(--gold-light);background:rgba(255,255,255,.08)}
.menu-toggle{display:none;background:transparent;color:#fff;border:0;font-size:28px;padding:5px 10px;line-height:1}
.has-dropdown{position:relative}
.has-dropdown>a span{font-size:11px;margin-left:4px;display:inline-block;transition:.3s;pointer-events:none}
.dropdown-menu{display:none;position:absolute;top:100%;left:0;min-width:220px;list-style:none;background:var(--green-dark);padding:7px 0;border-top:3px solid var(--gold);box-shadow:0 8px 20px rgba(0,0,0,.2);z-index:1500}
.dropdown-menu li{width:100%}
.nav-menu .dropdown-menu li a{display:block;padding:11px 17px;font-size:12px;color:#fff;border-bottom:1px solid rgba(255,255,255,.07)}
.nav-menu .dropdown-menu li a:hover{background:var(--green-light);color:var(--gold-light);padding-left:23px}
@media(min-width:951px){.has-dropdown:hover>.dropdown-menu,.has-dropdown:focus-within>.dropdown-menu{display:block}}

/* HERO */
.hero{width:100%;min-height:380px;background-image:linear-gradient(90deg,rgba(3,48,37,.90) 0%,rgba(3,48,37,.68) 48%,rgba(3,48,37,.12) 100%),url("./assets/baner.jpg");background-size:cover;background-position:center;background-repeat:no-repeat;display:flex;align-items:center;justify-content:flex-start;padding:35px 5%;color:#fff;overflow:hidden}
.hero-content{width:100%;max-width:760px;min-width:0}
.hero-label{font-size:22px;font-weight:500;margin-bottom:8px}
.hero-content h2{color:var(--gold-light);font-size:clamp(28px,4vw,44px);font-weight:800;line-height:1.2;margin-bottom:10px}
.hero-content h3{color:#fff;font-size:19px;font-weight:500;margin-bottom:10px}
.hero-message{color:#fff;font-size:15px;max-width:650px;margin-bottom:18px}
.hero-buttons{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
.hero-btn{display:inline-block;padding:10px 21px;background:transparent;color:#fff;border:2px solid var(--gold);border-radius:30px;font-size:14px;font-weight:700;transition:.3s}
.hero-btn:hover{background:var(--gold);color:var(--green)}
.secondary-btn{border-color:#fff}
.secondary-btn:hover{background:#fff;color:var(--green)}

/* SECTIONS */
section:not(.hero){padding:65px 7%}
.section-title{text-align:center;margin-bottom:35px}
.section-title h2{color:var(--green);font-size:32px;font-weight:800;margin-bottom:10px}
.section-title h2:after{content:"";display:block;width:100px;height:4px;background:var(--gold);margin:16px auto 0;border-radius:5px}
.section-title p{color:var(--gray);font-size:15px}
.about-section,.events-section,.contact-section{background:#fff}
.about-content{display:grid;grid-template-columns:1fr 1fr;gap:35px;align-items:center}
.about-image img{width:100%;height:300px;object-fit:cover;border-radius:8px;box-shadow:var(--shadow)}
.about-text h3{color:var(--green);font-size:22px;margin-bottom:15px}
.about-text p{color:var(--gray);font-size:14px;line-height:1.9;margin-bottom:15px}
.read-more{display:inline-block;color:var(--green);font-size:14px;font-weight:700;border-bottom:2px solid var(--gold);margin-top:8px}
.notice-section,.gallery-section{background:var(--light)}
.notice-box{max-width:900px;margin:auto;padding:25px;text-align:center;background:#fff;border-left:5px solid var(--gold);border-radius:6px;box-shadow:var(--shadow)}
.notice-box p,.event-box p{color:var(--gray);font-size:14px}
.event-box{max-width:900px;margin:auto;padding:30px;text-align:center;background:var(--light);border-radius:8px}
.event-box p{margin-bottom:15px}
.event-box a,.gallery-link a,.contact-section a{color:var(--green);font-size:14px;font-weight:700}
.gallery-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.gallery-grid:empty{display:none}
.gallery-grid img{width:100%;height:200px;object-fit:cover;border-radius:8px;transition:.3s}
.gallery-grid img:hover{transform:translateY(-4px)}
.gallery-link{text-align:center;margin-top:25px}
.membership-section{text-align:center;background:var(--green);color:#fff}
.membership-section .section-title h2{color:#fff}
.membership-section .section-title p{color:#e0e9e5}
.membership-btn{display:inline-block;margin:7px;padding:13px 24px;border:1px solid var(--gold);border-radius:6px;color:#fff;font-size:14px;font-weight:600;transition:.3s}
.membership-btn:hover{background:var(--gold);color:var(--green)}
.contact-section{text-align:center}
.contact-section p{color:var(--gray);font-size:14px;margin-bottom:15px}

/* =========================================
   MECHANICAL ALUMNI ASSOCIATION FOOTER
========================================= */

.mech-footer{
  --mf-forest:#073B2D;
  --mf-forest-dark:#05291F;
  --mf-gold:#D6B34A;
  --mf-mint:#E8F0EC;
  position:relative;
  isolation:isolate;
  width:100%;
  background:linear-gradient(115deg,#073B2D 0%,#052F25 55%,#05291F 100%);
  color:var(--mf-mint);
  padding:55px 5% 0;
  border-top:5px solid var(--mf-gold);
  overflow:hidden;
}

.mech-footer-container{
  position:relative;
  z-index:1;
  width:100%;
  max-width:1400px;
  margin:0 auto;
  display:grid;
  grid-template-columns:minmax(0,1.4fr) minmax(130px,.75fr) minmax(145px,.85fr) minmax(0,1.1fr);
  gap:30px;
  padding-bottom:42px;
  align-items:start;
}

.mech-footer-brand,
.mech-footer-column{
  min-width:0;
}

.mech-footer-brand-header{
  display:flex;
  align-items:center;
  gap:14px;
  margin-bottom:20px;
  padding-bottom:18px;
  border-bottom:1px solid rgba(214,179,74,.35);
}

.mech-footer-emblem{
  width:86px;
  height:86px;
  min-width:86px;
  flex-shrink:0;
  padding:4px;
  display:grid;
  place-items:center;
  overflow:hidden;
  border-radius:50%;
  background:#fff;
  border:3px solid var(--mf-gold);
  box-shadow:0 4px 15px rgba(0,0,0,.2);
}

.mech-footer-emblem img{
  display:block;
  width:100%;
  height:100%;
  object-fit:contain;
  border-radius:50%;
}

.mech-footer-brand-title{
  min-width:0;
  padding-left:13px;
  border-left:3px solid var(--mf-gold);
  display:flex;
  flex-direction:column;
}

.mech-footer-brand-title h2{
  order:1;
  color:var(--mf-gold);
  font-size:clamp(15px,1.45vw,20px);
  line-height:1.35;
  font-weight:800;
  margin:0 0 5px;
  overflow-wrap:anywhere;
}

.mech-footer-brand-title h3{
  order:2;
  color:var(--mf-mint);
  font-size:12px;
  font-weight:600;
  letter-spacing:.2px;
  line-height:1.5;
  margin:0 0 4px;
}

.mech-footer-brand-title span{
  order:3;
  color:#c3d9cd;
  font-size:11px;
  line-height:1.5;
}

.mech-footer-description{
  max-width:450px;
  color:#d0e0d7;
  font-size:13px;
  line-height:1.9;
  margin-bottom:19px;
}

.mech-footer-social-links{
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  gap:11px;
  margin:18px 0 22px;
}

.mech-footer-social-link{
  display:flex;
  align-items:center;
  gap:11px;
  width:100%;
  max-width:260px;
  color:var(--mf-mint);
  font-size:13px;
  transition:.25s;
}

.mech-footer-social-icon{
  width:38px;
  height:38px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  color:var(--mf-gold);
  background:rgba(214,179,74,.08);
  border:1px solid rgba(214,179,74,.5);
  border-radius:9px;
}

.mech-footer-social-icon svg{
  width:20px;
  height:20px;
  fill:currentColor;
}

.mech-footer-social-name{
  flex:1;
}

.mech-footer-social-arrow{
  color:var(--mf-gold);
  margin-left:auto;
  font-size:16px;
}

.mech-footer-social-link:hover{
  color:var(--mf-gold);
  transform:translateX(4px);
}

.mech-footer-email{
  max-width:400px;
  margin-top:23px;
}

.mech-footer-email-label{
  display:block;
  color:var(--mf-gold);
  font-size:12px;
  font-weight:700;
  letter-spacing:.7px;
  margin-bottom:8px;
}

.mech-footer-email-row{
  min-height:52px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  padding:9px 12px;
  background:rgba(255,255,255,.055);
  border:1px solid rgba(232,240,236,.25);
  border-radius:8px;
}

.mech-footer-email-row>a{
  min-width:0;
  color:var(--mf-mint);
  font-size:12px;
  overflow-wrap:anywhere;
}

.mech-footer-email-row>a:hover{
  color:var(--mf-gold);
}

.mech-footer-email-row button{
  width:34px;
  height:34px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  color:var(--mf-gold);
  background:transparent;
  border:1px solid rgba(214,179,74,.35);
  border-radius:6px;
  transition:.2s;
}

.mech-footer-email-row button:hover{
  background:rgba(214,179,74,.15);
}

.mech-footer-email-row button svg{
  width:19px;
  height:19px;
  fill:none;
  stroke:currentColor;
  stroke-width:1.8;
  stroke-linecap:round;
  stroke-linejoin:round;
}

.maa-copy-feedback{
  display:block;
  min-height:18px;
  margin-top:5px;
  color:var(--mf-gold);
  font-size:11px;
}

.mech-footer-column{
  min-width:0;
}

.mech-footer-column>h3{
  position:relative;
  color:var(--mf-gold);
  font-size:18px;
  font-weight:800;
  margin-bottom:24px;
  padding-bottom:13px;
}

.mech-footer-column>h3::after{
  content:"";
  position:absolute;
  left:0;
  bottom:0;
  width:48px;
  height:3px;
  background:var(--mf-gold);
  border-radius:3px;
}

.mech-footer-column ul{
  list-style:none;
  padding:0;
  margin:0;
}

.mech-footer-column ul li{
  margin-bottom:13px;
}

.mech-footer-column ul li a{
  display:inline-block;
  color:#d0e0d7;
  font-size:13px;
  line-height:1.7;
  transition:.25s;
}

.mech-footer-column ul li a::before{
  content:"›";
  color:var(--mf-gold);
  margin-right:10px;
  font-size:19px;
}

.mech-footer-column ul li a:hover{
  color:var(--mf-gold);
  transform:translateX(4px);
}

.mech-footer-membership ul{
  display:flex;
  flex-direction:column;
}

.mech-footer-membership ul li:nth-child(1){order:1}
.mech-footer-membership ul li:nth-child(2){order:2}
.mech-footer-membership ul li:nth-child(3){order:3}

.mech-footer-quick-links{
  margin-top:25px;
  padding-top:16px;
  border-top:1px solid rgba(214,179,74,.3);
}

.mech-footer-quick-links h4{
  color:var(--mf-gold);
  font-size:15px;
  font-weight:700;
  margin-bottom:13px;
}

.mech-footer-quick-links ul{
  list-style:none;
  padding:0;
  margin:0;
}

.mech-footer-quick-links ul li{
  margin-bottom:10px;
}

.mech-footer-quick-links a{
  display:inline-block;
  color:#d0e0d7;
  font-size:12px;
  transition:.2s;
}

.mech-footer-quick-links a::before{
  content:"›";
  color:var(--mf-gold);
  margin-right:9px;
  font-size:17px;
}

.mech-footer-quick-links a:hover{
  color:var(--mf-gold);
  transform:translateX(4px);
}

.maa-representatives-trigger{
  width:100%;
  min-height:62px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  margin-top:22px;
  padding:12px 15px;
  color:var(--mf-mint);
  background:rgba(255,255,255,.045);
  border:1px solid rgba(214,179,74,.65);
  border-left:4px solid var(--mf-gold);
  border-radius:8px;
  text-align:left;
  font-size:13px;
  font-weight:700;
  box-shadow:0 4px 14px rgba(0,0,0,.10);
  transition:.25s;
}

.maa-representatives-trigger:hover{
  color:var(--mf-gold);
  background:rgba(255,255,255,.10);
  border-color:var(--mf-gold);
  transform:translateY(-2px);
  box-shadow:0 7px 18px rgba(0,0,0,.16);
}

.maa-representatives-trigger span:last-child{
  width:30px;
  height:30px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  color:var(--mf-gold);
  background:rgba(214,179,74,.10);
  border:1px solid rgba(214,179,74,.35);
  border-radius:6px;
  font-size:21px;
}

.mech-footer-campus{
  min-width:0;
}

.mech-footer-info{
  display:flex;
  align-items:flex-start;
  gap:12px;
  margin-bottom:20px;
}

.mech-footer-info-icon{
  width:42px;
  height:42px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  color:var(--mf-gold);
  background:rgba(214,179,74,.10);
  border:1px solid rgba(214,179,74,.3);
  border-radius:10px;
  font-size:19px;
}

.mech-footer-info-icon svg{
  display:block;
  width:20px;
  height:20px;
  fill:none;
  stroke:currentColor;
  stroke-width:1.7;
  stroke-linecap:round;
  stroke-linejoin:round;
}

.mech-footer-info p{
  min-width:0;
  display:flex;
  flex-direction:column;
  gap:5px;
}

.mech-footer-info strong{
  color:var(--mf-mint);
  font-size:13px;
  font-weight:600;
  line-height:1.6;
}

.mech-footer-info p>span,
.mech-footer-info p>a{
  color:#c3d9cd;
  font-size:12px;
  line-height:1.9;
  overflow-wrap:anywhere;
}

.mech-footer-info p>a{
  color:var(--mf-gold);
  transition:.2s;
}

.mech-footer-info p>a:hover{
  color:#fff;
}

.mech-footer-join{
  display:none!important;
}

.mech-footer-bottom{
  position:relative;
  z-index:1;
  width:100%;
  max-width:1400px;
  min-height:80px;
  margin:0 auto;
  padding:20px 0;
  display:flex;
  align-items:center;
  justify-content:space-between;
  flex-wrap:wrap;
  gap:12px 20px;
  border-top:1px solid rgba(214,179,74,.35);
}

.mech-footer-bottom p{
  color:#b8cec1;
  font-size:12px;
}

.mech-footer-legal{
  display:flex;
  align-items:center;
  gap:12px;
  color:#91ad9d;
  font-size:12px;
}

.mech-footer-legal a{
  color:#d0e0d7;
  transition:.2s;
}

.mech-footer-legal a:hover{
  color:var(--mf-gold);
}

.mech-footer-tagline{
  color:#c3d9cd!important;
  font-style:italic;
  font-size:12px!important;
}

.mech-footer::after{
  content:"";
  position:absolute;
  z-index:0;
  right:-45px;
  bottom:0;
  width:230px;
  height:55px;
  border-top:2px solid var(--mf-gold);
  border-radius:50% 0 0 0;
  opacity:.5;
  pointer-events:none;
}

/* =========================================
   REPRESENTATIVES MODAL
========================================= */

.maa-rep-modal{
  position:fixed;
  inset:0;
  z-index:5000;
  display:none;
  align-items:center;
  justify-content:center;
  padding:20px;
}

.maa-rep-modal.active{
  display:flex;
}

.maa-rep-overlay{
  position:absolute;
  inset:0;
  background:rgba(0,0,0,.78);
  backdrop-filter:blur(5px);
}

.maa-rep-dialog{
  position:relative;
  z-index:1;
  width:100%;
  max-width:900px;
  max-height:90vh;
  display:flex;
  flex-direction:column;
  overflow:hidden;
  background:#fff;
  border-radius:14px;
  box-shadow:0 20px 65px rgba(0,0,0,.35);
  animation:maaRepShow .25s ease;
}

@keyframes maaRepShow{
  from{opacity:0;transform:translateY(20px) scale(.97)}
  to{opacity:1;transform:translateY(0) scale(1)}
}

.maa-rep-header{
  position:relative;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:15px;
  padding:24px 28px;
  background:#073B2D;
  border-bottom:3px solid #D6B34A;
}

.maa-rep-eyebrow{
  display:block;
  color:#D6B34A;
  font-size:10px;
  font-weight:700;
  letter-spacing:1.5px;
  margin-bottom:6px;
}

.maa-rep-header h2{
  color:#fff;
  font-size:22px;
  font-weight:800;
  line-height:1.3;
}

.maa-rep-header p{
  color:#d0e0d7;
  font-size:12px;
  margin-top:5px;
}

.maa-rep-close{
  width:36px;
  height:36px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  color:#D6B34A;
  background:rgba(255,255,255,.09);
  border:1px solid rgba(214,179,74,.4);
  border-radius:50%;
  font-size:25px;
  line-height:1;
  transition:.2s;
}

.maa-rep-close:hover{
  color:#05291F;
  background:#D6B34A;
}

.maa-rep-tabs{
  display:flex;
  gap:5px;
  padding:12px 22px 0;
  background:#f4f8f5;
  border-bottom:1px solid #dce8df;
}

.maa-rep-tab{
  padding:12px 17px;
  color:#61766a;
  background:transparent;
  border:0;
  border-bottom:3px solid transparent;
  font-size:12px;
  font-weight:700;
  transition:.2s;
}

.maa-rep-tab:hover{
  color:#073B2D;
}

.maa-rep-tab.active{
  color:#073B2D;
  border-bottom-color:#D6B34A;
}

.maa-rep-panel{
  min-height:0;
  padding:23px 25px;
  overflow-y:auto;
  background:#fff;
}

.maa-rep-section{
  margin-bottom:27px;
}

.maa-rep-section:last-child{
  margin-bottom:0;
}

.maa-rep-section-heading{
  display:flex;
  align-items:center;
  gap:12px;
  margin-bottom:15px;
  padding-bottom:11px;
  border-bottom:1px solid #e5ece7;
}

.maa-rep-section-icon{
  width:36px;
  height:36px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  color:#9c7814;
  background:#fbf4d9;
  border-radius:9px;
  font-size:17px;
}

.maa-rep-section-heading h3{
  color:#123c2c;
  font-size:15px;
  font-weight:800;
}

.maa-rep-section-heading p{
  color:#87968d;
  font-size:11px;
  margin-top:2px;
}

.maa-rep-card-grid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:12px;
}

.maa-rep-card{
  min-width:0;
  display:flex;
  align-items:center;
  gap:12px;
  padding:14px;
  background:#f7faf8;
  border:1px solid #e1eae4;
  border-radius:9px;
  transition:.2s;
}

.maa-rep-card:hover{
  border-color:#D6B34A;
  box-shadow:0 4px 15px rgba(0,0,0,.06);
  transform:translateY(-2px);
}

.maa-rep-avatar{
  width:43px;
  height:43px;
  flex-shrink:0;
  display:grid;
  place-items:center;
  color:#D6B34A;
  background:#073B2D;
  border-radius:50%;
  font-size:13px;
  font-weight:800;
}

.maa-rep-person{
  min-width:0;
  flex:1;
  display:flex;
  flex-direction:column;
}

.maa-rep-person h4{
  color:#153b2b;
  font-size:12px;
  font-weight:700;
  line-height:1.5;
  overflow-wrap:anywhere;
}

.maa-rep-role{
  color:#9a7b23;
  font-size:10px;
  font-weight:600;
  margin-top:3px;
}

.maa-rep-contact{
  min-width:0;
  max-width:145px;
  color:#819187;
  font-size:10px;
  text-align:right;
  overflow-wrap:anywhere;
}

.maa-batch-session{
  color:#647c6c;
  font-size:10px;
  margin-top:4px;
}

.maa-batch-toolbar{
  display:flex;
  align-items:flex-end;
  justify-content:space-between;
  gap:20px;
  margin-bottom:20px;
}

.maa-batch-toolbar h3{
  color:#123c2c;
  font-size:16px;
  font-weight:800;
}

.maa-batch-toolbar p{
  color:#87968d;
  font-size:11px;
  margin-top:4px;
}

.maa-batch-search{
  width:260px;
  flex-shrink:0;
}

.maa-batch-search label{
  display:block;
  color:#52675a;
  font-size:11px;
  font-weight:700;
  margin-bottom:5px;
}

.maa-batch-search input{
  width:100%;
  padding:10px 12px;
  color:#153b2b;
  background:#f7faf8;
  border:1px solid #dce8df;
  border-radius:7px;
  outline:none;
  font:inherit;
  font-size:12px;
}

.maa-batch-search input:focus{
  border-color:#D6B34A;
  box-shadow:0 0 0 3px rgba(214,179,74,.12);
}

.maa-batch-results{
  display:grid;
  grid-template-columns:1fr;
  gap:10px;
}

.maa-batch-empty{
  padding:25px 10px;
  color:#87968d;
  background:#f7faf8;
  border-radius:8px;
  text-align:center;
  font-size:12px;
}

.maa-rep-footer{
  display:flex;
  justify-content:space-between;
  gap:10px;
  padding:13px 25px;
  color:#8a9a8e;
  background:#f5f8f6;
  border-top:1px solid #e5ece7;
  font-size:10px;
}

/* LOGIN / REGISTER MODALS */

.register-modal,.login-modal{position:fixed;inset:0;z-index:2000;display:none;align-items:center;justify-content:center;padding:20px}
.register-modal.active,.login-modal.active{display:flex}
.register-modal-overlay,.login-modal-overlay{position:absolute;inset:0;background:rgba(0,0,0,.68);backdrop-filter:blur(5px)}
.register-modal-content,.login-modal-content{position:relative;z-index:1;width:100%;max-width:440px;max-height:90vh;overflow-y:auto;padding:35px 28px 25px;background:#fff;border-radius:14px;text-align:center;box-shadow:0 15px 50px rgba(0,0,0,.25);animation:popupShow .25s ease}
@keyframes popupShow{from{opacity:0;transform:translateY(20px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
.register-close,.login-close{position:absolute;top:10px;right:14px;width:35px;height:35px;border:0;border-radius:50%;background:var(--light);color:var(--green);font-size:27px;line-height:1}
.register-modal-icon,.login-modal-icon{font-size:42px;margin-bottom:10px}
.register-modal-content h2,.login-modal-content h2{color:var(--green);font-size:21px;margin-bottom:7px}
.register-modal-content>p,.login-modal-content>p{color:var(--gray);font-size:13px;margin-bottom:22px}
.register-options,.login-options{display:flex;flex-direction:column;gap:12px}
.register-option,.login-option{display:flex;align-items:center;gap:13px;padding:15px;border:1px solid #e5eae7;border-radius:9px;text-align:left;transition:.25s}
.register-option:hover,.login-option:hover{border-color:var(--gold);background:#faf8f0;transform:translateX(4px)}
.option-icon{width:43px;height:43px;display:flex;align-items:center;justify-content:center;flex-shrink:0;border-radius:9px;background:#edf4f1;font-size:23px}
.option-text{flex:1;display:flex;flex-direction:column}
.option-text strong{color:var(--green);font-size:14px}
.option-text small{color:var(--gray);font-size:11px}
.option-arrow{color:var(--gold);font-size:23px;font-weight:700}
.admin-option .option-icon{background:#f8f0df}
.register-modal-footer,.login-modal-footer{margin:22px 0 0!important;padding-top:15px;border-top:1px solid #eee;color:#999!important;font-size:11px!important}

/* PROFILE MENU */

#profileNavItem{position:relative}
#profileNavItem>button{display:block;padding:15px 10px;color:#fff;background:transparent;border:0;font-size:12px;font-weight:600;white-space:nowrap}
#profileNavItem>button:hover{color:var(--gold-light);background:rgba(255,255,255,.08)}
.profile-panel{position:fixed;z-index:3000;top:165px;right:20px;width:min(350px,calc(100vw - 24px));background:#fff;border:1px solid #e5eae7;border-top:4px solid var(--gold);border-radius:12px;box-shadow:0 12px 35px rgba(0,0,0,.22);overflow:hidden}
.profile-panel-header{display:flex;align-items:center;gap:12px;padding:16px;background:#f5f7f6}
.profile-avatar{width:44px;height:44px;display:grid;place-items:center;flex-shrink:0;border-radius:50%;background:#e5eee9;font-size:23px}
.profile-identity{min-width:0;flex:1;display:flex;flex-direction:column;text-align:left}
.profile-identity strong{color:var(--green);font-size:14px;overflow-wrap:anywhere}
.profile-identity small{color:var(--gray);font-size:11px;overflow-wrap:anywhere}
#closeProfilePanel{border:0;background:transparent;color:var(--green);font-size:25px;padding:0 5px}
.profile-panel-body{padding:15px;display:flex;flex-direction:column;gap:12px}
.profile-action,.profile-logout{width:100%;padding:11px 13px;border-radius:7px;font-size:13px;font-weight:600}
.profile-action{border:1px solid #dce6e0;background:#f7faf8;color:var(--green);text-align:left}
.profile-logout{border:1px solid #b94a48;background:#fff;color:#a52b28}
#changePasswordForm{display:flex;flex-direction:column;gap:8px;text-align:left}
#changePasswordForm label{font-size:12px;font-weight:600;color:var(--green)}
#changePasswordForm input{width:100%;padding:11px;border:1px solid #d5ded9;border-radius:6px;font:inherit;font-size:13px;outline:none}
#changePasswordForm input:focus{border-color:var(--green);box-shadow:0 0 0 2px rgba(16,62,53,.1)}
#changePasswordForm button{padding:11px;border:0;border-radius:6px;background:var(--green);color:#fff;font-weight:600}
#changePasswordForm button:disabled{opacity:.6;cursor:wait}
#passwordMessage{font-size:12px;color:#a52b28;overflow-wrap:anywhere}
#authNoticeToast{display:none;position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#062e24;color:#fff;padding:12px 18px;border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.25);z-index:9999;font-size:14px;text-align:center;max-width:90%}
#authNoticeToast.visible{display:block}

/* RESPONSIVE */

@media(max-width:950px){
  .header{min-height:105px;grid-template-columns:75px minmax(0,1fr) 75px}
  .header-logo{width:70px;height:70px}
  .header-title h1{font-size:23px}
  .header-title p{font-size:12px}
  .header-title span{font-size:10px}
  .navbar{min-height:55px}
  .menu-toggle{display:block;margin-left:auto}
  .nav-menu{display:none;position:absolute;top:100%;right:0;width:100%;max-height:75vh;overflow-y:auto;background:var(--green);flex-direction:column;align-items:stretch;gap:0;box-shadow:0 5px 12px rgba(0,0,0,.15);z-index:1600}
  .nav-menu.active{display:flex}
  .nav-menu li{width:100%}
  .nav-menu li a,.nav-menu li button{width:100%;text-align:left;padding:13px 22px;font-size:13px;border-bottom:1px solid rgba(255,255,255,.08)}
  .nav-menu .has-dropdown>a{display:flex;justify-content:space-between;align-items:center}
  .nav-menu .dropdown-menu{display:none;position:static;width:100%;min-width:100%;background:var(--green-dark);box-shadow:none;border-top:1px solid rgba(255,255,255,.15);padding:0}
  .nav-menu .has-dropdown.open>.dropdown-menu{display:block}
  .nav-menu .has-dropdown.open>a span{transform:rotate(180deg)}
  .nav-menu .dropdown-menu li a{padding:11px 35px}
  .about-content{gap:25px}
  #profileNavItem>button{padding:13px 22px;text-align:left}
  .profile-panel{top:145px;right:12px}

  .mech-footer{
    padding:45px 5% 0;
  }

  .mech-footer-container{
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:36px 28px;
  }

  .mech-footer-brand{
    grid-column:1 / -1;
  }

  .mech-footer-brand-header{
    max-width:650px;
  }

  .mech-footer-brand-title h2{
    font-size:20px;
  }

  .mech-footer-description{
    max-width:700px;
  }

  .mech-footer-social-links{
    flex-direction:row;
    flex-wrap:wrap;
    gap:12px 25px;
  }

  .mech-footer-email{
    max-width:430px;
  }

  .mech-footer-column>h3{
    font-size:19px;
  }

  .mech-footer-bottom{
    justify-content:space-between;
  }
}

/* MOBILE */

@media(max-width:650px){
  html{scroll-padding-top:20px}
  .header{min-height:88px;grid-template-columns:52px minmax(0,1fr) 52px;padding:8px 10px;gap:6px}
  .header-logo{width:48px;height:48px;padding:3px}
  .header-title h1{font-size:15px;line-height:1.3}
  .header-title p{font-size:9px;line-height:1.4;margin-top:4px}
  .header-title span{font-size:8px;line-height:1.4;margin-top:4px}
  .navbar{min-height:48px;padding:0 15px}
  .menu-toggle{font-size:27px}
  .hero{min-height:360px;padding:30px 12px;justify-content:center;text-align:center;background-position:center}
  .hero-content{max-width:100%}
  .hero-label{font-size:17px;margin-bottom:8px}
  .hero-content h2{font-size:clamp(12px,4.3vw,20px);line-height:1.3;white-space:nowrap;margin-bottom:10px;letter-spacing:-.5px}
  .hero-content h3{font-size:16px;line-height:1.5;margin-bottom:10px}
  .hero-message{font-size:13px;line-height:1.7;margin:0 auto 17px}
  .hero-buttons{justify-content:center;gap:9px}
  .hero-btn{padding:9px 14px;font-size:12px}
  section:not(.hero){padding:42px 18px}
  .section-title{margin-bottom:25px}
  .section-title h2{font-size:23px}
  .section-title p{font-size:12px}
  .about-content{grid-template-columns:1fr;gap:22px}
  .about-image img{height:210px}
  .about-text h3{font-size:19px}
  .about-text p{font-size:13px}
  .gallery-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .gallery-grid img{height:135px}
  .membership-btn{display:block;max-width:250px;margin:10px auto}

  .mech-footer{
    padding:36px 18px 0;
  }

  .mech-footer-container{
    grid-template-columns:1fr;
    gap:30px;
    padding-bottom:28px;
  }

  .mech-footer-brand{
    grid-column:auto;
  }

  .mech-footer-brand-header{
    gap:11px;
    margin-bottom:19px;
    padding-bottom:17px;
  }

  .mech-footer-emblem{
    width:65px;
    height:65px;
    min-width:65px;
    padding:3px;
  }

  .mech-footer-brand-title{
    padding-left:10px;
    border-left-width:3px;
  }

  .mech-footer-brand-title h2{
    font-size:16px;
    line-height:1.35;
  }

  .mech-footer-brand-title h3{
    font-size:10px;
  }

  .mech-footer-brand-title span{
    font-size:9px;
  }

  .mech-footer-description{
    font-size:12px;
    line-height:1.85;
    margin-bottom:15px;
  }

  .mech-footer-social-links{
    flex-direction:column;
    gap:10px;
    margin:16px 0 18px;
  }

  .mech-footer-social-link{
    max-width:260px;
    font-size:12px;
  }

  .mech-footer-social-icon{
    width:35px;
    height:35px;
  }

  .mech-footer-email{
    max-width:100%;
    margin-top:19px;
  }

  .mech-footer-email-row{
    min-height:48px;
  }

  .mech-footer-column>h3{
    font-size:18px;
    margin-bottom:19px;
    padding-bottom:11px;
  }

  .mech-footer-column ul li{
    margin-bottom:11px;
  }

  .mech-footer-column ul li a{
    font-size:13px;
  }

  .mech-footer-quick-links{
    margin-top:20px;
    padding-top:14px;
  }

  .mech-footer-quick-links h4{
    font-size:14px;
  }

  .maa-representatives-trigger{
    min-height:57px;
    margin-top:18px;
    padding:11px 13px;
    font-size:12px;
  }

  .mech-footer-info{
    gap:10px;
    margin-bottom:16px;
  }

  .mech-footer-info-icon{
    width:38px;
    height:38px;
  }

  .mech-footer-info-icon svg{
    width:18px;
    height:18px;
  }

  .mech-footer-info strong{
    font-size:12px;
  }

  .mech-footer-info p>span,
  .mech-footer-info p>a{
    font-size:11px;
  }

  .mech-footer-bottom{
    flex-direction:column;
    justify-content:center;
    align-items:center;
    text-align:center;
    padding:18px 0;
    gap:9px;
  }

  .mech-footer-bottom p{
    font-size:10px;
    line-height:1.7;
  }

  .mech-footer-legal{
    justify-content:center;
    flex-wrap:wrap;
    font-size:10px;
  }

  .mech-footer-tagline{
    font-size:10px!important;
  }

  .maa-rep-modal{
    padding:10px;
  }

  .maa-rep-dialog{
    max-height:94vh;
    border-radius:11px;
  }

  .maa-rep-header{
    padding:18px 16px;
  }

  .maa-rep-header h2{
    font-size:18px;
  }

  .maa-rep-header p{
    font-size:10px;
  }

  .maa-rep-eyebrow{
    font-size:8px;
  }

  .maa-rep-tabs{
    padding:8px 10px 0;
  }

  .maa-rep-tab{
    flex:1;
    padding:11px 6px;
    font-size:10px;
  }

  .maa-rep-panel{
    padding:16px 13px;
  }

  .maa-rep-card-grid{
    grid-template-columns:1fr;
    gap:9px;
  }

  .maa-rep-card{
    padding:11px;
  }

  .maa-rep-contact{
    max-width:115px;
    font-size:9px;
  }

  .maa-rep-person h4{
    font-size:11px;
  }

  .maa-batch-toolbar{
    align-items:stretch;
    flex-direction:column;
    gap:13px;
  }

  .maa-batch-search{
    width:100%;
  }

  .maa-rep-footer{
    padding:11px 13px;
    font-size:9px;
  }

  .register-modal-content,.login-modal-content{padding:32px 18px 22px}
  .register-modal-content h2,.login-modal-content h2{font-size:18px}
  .profile-panel{top:145px;right:8px}
}

/* SMALL MOBILE */

@media(max-width:380px){
  .header-title h1{font-size:13px}
  .header-title p,.header-title span{font-size:7px}
  .header-logo{width:43px;height:43px}
  .hero-content h2{font-size:clamp(11px,4vw,16px);white-space:nowrap}
  .hero-content h3{font-size:15px}
  .hero-message{font-size:12px}

  .mech-footer{
    padding-left:14px;
    padding-right:14px;
  }

  .mech-footer-emblem{
    width:56px;
    height:56px;
    min-width:56px;
  }

  .mech-footer-brand-title h2{
    font-size:14px;
  }

  .mech-footer-brand-title h3{
    font-size:9px;
  }

  .mech-footer-brand-title span{
    font-size:8px;
  }

  .mech-footer-description{
    font-size:11px;
  }

  .mech-footer-email-row>a{
    font-size:10px;
  }

  .mech-footer-social-link{
    font-size:11px;
  }

  .maa-rep-header h2{
    font-size:16px;
  }

  .maa-rep-tab{
    font-size:9px;
  }
}

/* FOCUS ACCESSIBILITY */

a:focus-visible,button:focus-visible{
  outline:2px solid var(--gold);
  outline-offset:3px;
}

/* HEADER ACTION ICONS AND PROFILE ICON */

.header-icon-item{display:flex;align-items:center}
.nav-menu li .header-icon{width:36px;height:36px;padding:7px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.25);border-radius:50%;color:#fff;background:rgba(255,255,255,.06);opacity:.72}
.header-icon svg,#profileNavItem>button svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#profileNavItem>button{width:38px;height:38px;padding:8px;display:grid;place-items:center;border:1px solid var(--gold);border-radius:50%}
#profileNavItem>button svg{width:20px;height:20px}
.profile-action small{float:right;color:#999;font-size:10px;font-weight:400}
.profile-action:disabled{opacity:.58;cursor:not-allowed}

@media(max-width:950px){
  .header-icon-item{padding:4px 14px}
  .nav-menu li .header-icon{width:34px;height:34px}
  #profileNavItem>button{margin:5px 14px}
}

/* REPRESENTATIVES MODAL BODY LOCK */

body.maa-rep-open{
  overflow:hidden;
}

/* =========================================
   LOGIN REQUIRED POPUP
   Homepage Overlay — Green & Gold Theme
========================================= */

.login-required-modal {
  position: fixed;
  inset: 0;
  z-index: 6000;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-required-modal.active {
  display: flex;
}

/* HOMEPAGE OVERLAY */

.login-required-overlay {
  position: absolute;
  inset: 0;
  background: rgba(5, 35, 27, .48);
  backdrop-filter: blur(3px);
  -webkit-backdrop-filter: blur(3px);
}

/* POPUP CONTENT */

.login-required-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 430px;
  padding: 38px 30px 25px;
  background: #fff;
  border: 1px solid rgba(201, 166, 70, .45);
  border-top: 5px solid var(--gold);
  border-radius: 14px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, .28);
  animation: loginRequiredShow .25s ease;
}

/* POPUP ANIMATION */

@keyframes loginRequiredShow {
  from {
    opacity: 0;
    transform: translateY(20px) scale(.96);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* CLOSE BUTTON */

.login-required-close {
  position: absolute;
  top: 12px;
  right: 14px;
  width: 35px;
  height: 35px;
  display: grid;
  place-items: center;
  border: 1px solid #e5eae7;
  border-radius: 50%;
  background: var(--light);
  color: var(--green);
  font-size: 26px;
  line-height: 1;
  transition: .25s;
}

.login-required-close:hover {
  color: #fff;
  background: var(--green);
  border-color: var(--green);
  transform: rotate(90deg);
}

/* ICON */

.login-required-icon {
  width: 68px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 17px;
  background: #edf4f1;
  border: 1px solid rgba(201, 166, 70, .45);
  border-radius: 50%;
  font-size: 32px;
}

/* TITLE */

.login-required-content h2 {
  color: var(--green);
  font-size: 23px;
  font-weight: 800;
  margin-bottom: 10px;
}

/* MESSAGE */

.login-required-content > p {
  color: var(--gray);
  font-size: 13px;
  line-height: 1.8;
  margin-bottom: 23px;
}

/* ACTION BUTTONS */

.login-required-actions {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  gap: 10px;
}

.login-required-login-btn,
.login-required-signup-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-width: 0;
  min-height: 48px;
  padding: 12px 10px;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  transition: .25s;
}

/* LOGIN NOW */

.login-required-login-btn {
  color: #fff;
  background: var(--green);
  border: 1px solid var(--green);
  box-shadow: 0 4px 12px rgba(16, 62, 53, .15);
}

.login-required-login-btn:hover {
  background: var(--green-dark);
  border-color: var(--green-dark);
  transform: translateY(-2px);
  box-shadow: 0 7px 18px rgba(16, 62, 53, .2);
}

/* CREATE ACCOUNT */

.login-required-signup-btn {
  color: var(--green);
  background: #fff;
  border: 1px solid var(--gold);
}

.login-required-signup-btn:hover {
  color: var(--green);
  background: #faf6e8;
  border-color: var(--gold);
  transform: translateY(-2px);
}

/* POPUP FOOTER */

.login-required-content .login-required-footer {
  margin: 22px 0 0;
  padding-top: 15px;
  border-top: 1px solid #e9eee9;
  color: #999;
  font-size: 10px;
  font-weight: 500;
}

/* MOBILE RESPONSIVE */

@media (max-width: 650px) {
  .login-required-modal {
    padding: 15px;
  }

  .login-required-content {
    max-width: 380px;
    padding: 34px 20px 22px;
    border-radius: 12px;
  }

  .login-required-icon {
    width: 60px;
    height: 60px;
    font-size: 28px;
    margin-bottom: 14px;
  }

  .login-required-content h2 {
    font-size: 20px;
  }

  .login-required-content > p {
    font-size: 12px;
    line-height: 1.8;
  }

  .login-required-login-btn,
  .login-required-signup-btn {
    min-height: 45px;
    font-size: 12px;
    padding: 11px 8px;
  }
}

/* SMALL MOBILE */

@media (max-width: 380px) {
  .login-required-content {
    padding: 32px 16px 20px;
  }

  .login-required-content h2 {
    font-size: 18px;
  }

  .login-required-content > p {
    font-size: 11px;
  }

  .login-required-actions {
    gap: 7px;
  }

  .login-required-login-btn,
  .login-required-signup-btn {
    font-size: 11px;
    padding: 10px 5px;
  }
}

/* =========================================
   PROFILE NAME BESIDE PROFILE ICON
========================================= */

#profileNavItem {
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
}

#profileNavItem > button {
  flex-shrink: 0;
}

.profile-nav-name {
  display: inline-block;
  max-width: 130px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  cursor: default;
}

/* MOBILE: KEEP PROFILE ICON ONLY */

@media (max-width: 950px) {
  .profile-nav-name {
    display: none;
  }

  #profileNavItem {
    display: flex;
    align-items: center;
  }
}
