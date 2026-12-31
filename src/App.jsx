import React from "react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDown, ArrowUpRight, Cake, Check, ChevronRight, Gift, Heart, Menu, Music2, Pause, Play, Send, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp } from "firebase/firestore";
import { birthdayData as data } from "./data";
import { db, firebaseEnabled } from "./firebase";

const rise = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: .7, ease: "easeOut" } } };
function Reveal({ children, className = "" }) {
  return <motion.div className={className} variants={rise} initial="hidden" whileInView="show" viewport={{ once: true, amount: .15 }}>{children}</motion.div>;
}
function SectionHeading({ eyebrow, title, sub }) {
  return <div className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{sub && <p>{sub}</p>}</div>;
}
function App() {
  const [musicOn, setMusicOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [wish, setWish] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestMessage, setGuestMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [guestStatus, setGuestStatus] = useState("");
  const [candleLit, setCandleLit] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (!firebaseEnabled) {
      try { setMessages(JSON.parse(localStorage.getItem("birthday-guestbook") || "[]")); } catch { setMessages([]); }
      return;
    }
    const q = query(collection(db, "birthdayMessages"), orderBy("createdAt", "desc"), limit(60));
    return onSnapshot(q, snap => setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() }))), () => setGuestStatus("Could not load messages right now."));
  }, []);

  const toggleMusic = () => {
    const audio = document.getElementById("birthday-audio");
    if (!audio) return;
    if (musicOn) audio.pause();
    else audio.play().catch(() => setGuestStatus("Add an audio file to public/music/birthday-song.mp3 to enable music."));
    setMusicOn(!musicOn);
  };
  const submitMessage = async (e) => {
    e.preventDefault();
    const name = guestName.trim(), message = guestMessage.trim();
    if (!name || !message) return setGuestStatus("Please add your name and a message.");
    if (name.length > 45 || message.length > 500) return setGuestStatus("Please keep your name under 45 characters and message under 500.");
    const item = { name, message, createdAt: new Date().toISOString() };
    console.log("Firebase enabled:", firebaseEnabled);
    console.log("Firestore database:", db);
    try {
      if (firebaseEnabled) {
        await addDoc(collection(db, "birthdayMessages"), { ...item, createdAt: serverTimestamp() });
      } else {
        const next = [item, ...messages].slice(0, 60);
        localStorage.setItem("birthday-guestbook", JSON.stringify(next));
        setMessages(next);
      }
      setGuestName(""); setGuestMessage("");
      setGuestStatus(firebaseEnabled ? "Your birthday wish has been added. Thank you!" : "Saved in this browser's demo guestbook. Connect Firebase to share it publicly.");
    } catch (error) {
      console.error("Firebase Guestbook Error:", error);
      setGuestStatus(
        `Your message could not be sent: ${error.message}`
  );
}
  };
  const chooseAnswer = (i) => {
    if (answer !== null) return;
    setAnswer(i);
    if (i === data.quiz[quizIndex].correct) setQuizScore(s => s + 1);
  };
  const nextQuestion = () => {
    if (quizIndex + 1 >= data.quiz.length) setQuizDone(true);
    else { setQuizIndex(i => i + 1); setAnswer(null); }
  };
  const finishWish = () => { setWish(true); setCandleLit(false); setShowConfetti(true); setTimeout(() => setShowConfetti(false), 4200); };
  const nav = [["Memories", "#memories"], ["A letter", "#letter"], ["Awards", "#awards"], ["Quiz", "#quiz"], ["Wishes", "#guestbook"]];
  return <>
    <audio id="birthday-audio" loop src="/music/birthday-song.mp3" />
    <header className="nav-wrap">
      <a className="brand" href="#home">A DAY <i>MADE</i> FOR YOU<span>✳</span></a>
      <nav className={menuOpen ? "nav-links open" : "nav-links"}>{nav.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}</nav>
      <div className="nav-actions">
        <button className="music-button" onClick={toggleMusic} aria-label={musicOn ? "Pause music" : "Play music"}>{musicOn ? <Pause size={15}/> : <Music2 size={15}/>}<span>{musicOn ? "Pause" : "Music"}</span></button>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button>
      </div>
    </header>

    <main>
      <section className="hero" id="home">
        <div className="hero-grain"/>
        <div className="hero-top"><span>DECEMBER 31, 2026</span><span>A CELEBRATION OF YOU</span></div>
        <motion.div className="hero-content" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
          <span className="eyebrow">A LITTLE SOMETHING, MADE WITH LOVE</span>
          <h1>Today is<br/>all <em>about</em> you<span className="dot">.</span></h1>
          <p>{data.intro}</p>
          <a className="round-link" href="#memories"><span>Explore your day</span><ArrowDown size={17}/></a>
        </motion.div>
        <div className="hero-side-note">A FRIENDSHIP IN A THOUSAND LITTLE MOMENTS</div>
        <div className="hero-bottom"><span>FOR {data.name}</span><span>SCROLL TO DISCOVER ↓</span><span>EST. TODAY · ALWAYS FRIENDS</span></div>
        <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
      </section>

      <section className="intro-section section-pad">
        <Reveal><span className="eyebrow">A NOTE BEFORE WE BEGIN</span><p className="intro-statement">Some people make life feel <em>lighter.</em><br/>You make the ordinary feel <em>special.</em></p><div className="intro-sign">And today, we celebrate that. <Heart size={15}/></div></Reveal>
      </section>

      <section className="memories section-pad" id="memories">
        <Reveal><SectionHeading eyebrow="01 / THE GOOD OLD DAYS" title="Little moments. Big memories." sub="A collection of moments that deserve a place in the story." /></Reveal>
        <div className="memory-grid">{data.memories.map((m, i) => <Reveal key={i}><article className={`memory-card memory-${i+1}`}><div className="memory-image">{m.src ? <img src={m.src} alt={m.caption}/> : <div className="photo-placeholder"><span>YOUR PHOTO HERE</span><Gift size={25}/><small>Add an image in src/data.js</small></div>}<span className="photo-number">0{i+1}</span></div><div className="memory-meta"><span>{m.date}</span><p>{m.caption}</p></div></article></Reveal>)}</div>
        <p className="small-note">The photos are placeholders for now. Add your own in <code>src/data.js</code> and <code>public/images/memories/</code>.</p>
      </section>

      <section className="letter-section section-pad" id="letter">
        <div className="letter-art"><div className="letter-sun"/><span>WITH LOVE, ALWAYS</span><div className="letter-mark">A<br/><i>note</i><br/>for you.</div><span className="letter-bottom">OPEN WHEN YOU'RE READY</span></div>
        <div className="letter-copy"><span className="eyebrow">02 / FROM THE HEART</span><h2>There are things<br/>worth <em>saying.</em></h2><p>A little reminder of how much your friendship means, tucked into a letter just for you.</p><button className="text-link" onClick={() => setLetterOpen(true)}>Open your letter <ArrowUpRight size={17}/></button></div>
      </section>

      <section className="awards-section section-pad" id="awards">
        <Reveal><SectionHeading eyebrow="03 / HIGHLY OFFICIAL" title="The friendship awards." sub="A few honours for a person who deserves a standing ovation." /></Reveal>
        <div className="awards-grid">{data.awards.map(([title, desc], i) => <Reveal key={title}><article className="award-card"><span className="award-index">AWARD NO. 0{i+1}</span><div className="award-icon"><Sparkles size={22}/></div><h3>{title}</h3><p>{desc}</p><span className="award-stamp">CERTIFIED<br/>LEGEND</span></article></Reveal>)}</div>
      </section>

      <section className="quiz-section section-pad" id="quiz">
        <div className="quiz-intro"><span className="eyebrow">04 / JUST FOR FUN</span><h2>How well do<br/>you know <em>us?</em></h2><p>A tiny friendship challenge. No pressure, but your reputation may be at stake.</p><div className="quiz-decoration">✳</div></div>
        <div className="quiz-panel">
          {!quizDone ? <><div className="quiz-top"><span>QUESTION {quizIndex+1} / {data.quiz.length}</span><span>{Math.round((quizIndex/data.quiz.length)*100)}% COMPLETE</span></div><div className="progress"><span style={{width: `${((quizIndex+1)/data.quiz.length)*100}%`}}/></div><h3>{data.quiz[quizIndex].q}</h3><div className="quiz-options">{data.quiz[quizIndex].a.map((a,i)=><button key={a} className={`quiz-option ${answer===i ? "selected" : ""} ${answer!==null && i===data.quiz[quizIndex].correct ? "correct" : ""}`} onClick={()=>chooseAnswer(i)}><span>{String.fromCharCode(65+i)}</span>{a}{answer!==null && i===data.quiz[quizIndex].correct && <Check size={17}/>}</button>)}</div>{answer!==null && <div className="quiz-feedback"><p>{answer===data.quiz[quizIndex].correct ? "Lovely answer." : "A fair guess."} {data.quiz[quizIndex].note}</p><button className="text-link" onClick={nextQuestion}>{quizIndex===data.quiz.length-1 ? "See my result" : "Next question"} <ChevronRight size={16}/></button></div>}</> : <div className="quiz-result"><span className="eyebrow">CHALLENGE COMPLETE</span><div className="result-number">{quizScore}<small>/{data.quiz.length}</small></div><h3>{quizScore===data.quiz.length ? "Friendship expert." : "A friendship in progress."}</h3><p>Either way, the best part is all the memories still waiting to happen.</p><button className="text-link" onClick={()=>{setQuizIndex(0);setQuizScore(0);setQuizDone(false);setAnswer(null);}}>Play again ↗</button></div>}</div>
      </section>

      <section className="guestbook-section section-pad" id="guestbook">
        <Reveal><SectionHeading eyebrow="05 / FROM YOUR PEOPLE" title="A few words for you." sub="Leave a little love for the birthday person. Every kind word belongs here." /></Reveal>
        <div className="guestbook-layout">
          <form className="guest-form" onSubmit={submitMessage}><label htmlFor="guest-name">YOUR NAME</label><input id="guest-name" value={guestName} onChange={e=>setGuestName(e.target.value)} placeholder="What should we call you?" maxLength="45" required/><label htmlFor="guest-message">YOUR BIRTHDAY WISH</label><textarea id="guest-message" value={guestMessage} onChange={e=>setGuestMessage(e.target.value)} placeholder="Write something lovely..." rows="5" maxLength="500" required/><div className="form-bottom"><span>{guestMessage.length}/500</span><button className="send-button" type="submit">Send your wish <Send size={15}/></button></div>{guestStatus && <p className="form-status" role="status">{guestStatus}</p>}</form>
          <div className="message-wall"><div className="wall-heading"><span>THE WISH WALL</span><span>{messages.length} NOTES</span></div>{messages.length ? messages.map((m,i)=><article className="wish-card" key={m.id || `${m.name}-${i}`}><span className="wish-quote">“</span><p>{m.message}</p><span className="wish-author">— {m.name}</span></article>) : <div className="empty-wall"><Heart size={22}/><p>The first message is waiting to be written.</p><small>Be the one to start the wish wall.</small></div>}</div>
        </div>
        {!firebaseEnabled && <p className="small-note warning-note">Demo mode: messages are stored only in the current browser. Configure Firebase to make the guestbook shared across visitors.</p>}
      </section>

      <section className="finale-section section-pad" id="finale">
        <Reveal><span className="eyebrow">06 / ONE LAST THING</span><h2>Make a <em>wish.</em></h2><p>Take a breath. Think of something wonderful. This moment is yours.</p></Reveal>
        <div className="cake-wrap"><div className="cake-glow"/><div className="cake"><div className="cake-candle"><span className={candleLit ? "flame" : "flame out"}/></div><div className="cake-top"/><div className="cake-body"><span className="icing icing-one"/><span className="icing icing-two"/><span className="icing icing-three"/></div><div className="cake-plate"/></div></div>
        {!wish ? <button className="wish-button" onClick={finishWish}><Sparkles size={16}/> Make your wish</button> : <div className="wish-complete"><h3>May it find its way to you. ✨</h3><p>Happy birthday, {data.name}.</p><button className="text-link" onClick={()=>{setWish(false);setCandleLit(true);}}>Light the candle again ↗</button></div>}
        {showConfetti && <div className="confetti" aria-hidden="true">{Array.from({length:36},(_,i)=><i key={i} style={{"--i":i}}/>)}</div>}
      </section>
    </main>

    <footer className="footer"><a className="brand" href="#home">A DAY <i>MADE</i> FOR YOU<span>✳</span></a><p>Made with care, for a friend beyond compare.</p><a href="#home" className="back-top">BACK TO THE TOP ↑</a><small>© 2026 · A little celebration of friendship</small></footer>

    <AnimatePresence>{letterOpen && <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setLetterOpen(false)}><motion.div className="letter-modal" initial={{y:25,opacity:0}} animate={{y:0,opacity:1}} exit={{y:15,opacity:0}} onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setLetterOpen(false)} aria-label="Close letter"><X/></button><span className="eyebrow">A LETTER FOR {data.name}</span><h2>Dear <em>friend,</em></h2>{data.letter.split("\n\n").map((p,i)=><p key={i}>{p}</p>)}<div className="letter-signoff">With love, always. <Heart size={15}/></div></motion.div></motion.div>}</AnimatePresence>
  </>;
}
export default App;