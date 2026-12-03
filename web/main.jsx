import React,{useEffect,useState} from "react";
import{createRoot}from"react-dom/client";
import"./style.css";
function App(){
 const [level,setLevel]=useState("easy"),[id,setId]=useState(null),[word,setWord]=useState(""),[history,setHistory]=useState([]),[letter,setLetter]=useState(""),[message,setMessage]=useState("Выберите сложность и начните игру."),[busy,setBusy]=useState(false);
 const tg=window.Telegram?.WebApp; useEffect(()=>{tg?.ready();tg?.expand();},[]);
 const initData=tg?.initData||"";
 async function api(path,body){const r=await fetch("/api/"+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...body,initData})});const d=await r.json();if(!r.ok)throw Error(d.error||"Ошибка");return d;}
 async function start(){setBusy(true);try{const d=await api("game",{level});setId(d.id);setHistory([]);setLetter("");setMessage("Игра началась. Введите любое существительное.");}catch(e){setMessage(e.message);}finally{setBusy(false);}}
 async function send(){if(!word.trim())return;setBusy(true);try{const d=await api("word",{id,word});setHistory(h=>[...h,word,d.reply].filter(Boolean));setLetter(d.game.currentLetter||"");setWord("");setMessage(d.reply?`Мой ход: ${d.reply}`:"У меня закончились слова! Вы победили.");}catch(e){setMessage(e.message);}finally{setBusy(false);}}
 async function surrender(){try{await api("surrender",{id});setId(null);setMessage("Вы сдались. Начните новую игру!");}catch(e){setMessage(e.message);}}
 return <main><header><div className="logo">С</div><div><h1>Слова</h1><p>Развивай свой словарный запас</p></div></header>
 <section className="panel"><h2>Новая игра</h2><div className="levels">{[["easy","Лёгкий"],["medium","Средний"],["hard","Сложный"],["ultra","Эксперт"]].map(([v,n])=><button className={level===v?"chosen "+v:v} onClick={()=>setLevel(v)}>{n}</button>)}</div><button className="primary" onClick={start} disabled={busy}>Начать игру</button></section>
 <section className="panel"><h2>Партия</h2><p>{message}</p>{letter&&<p className="letter">Следующая буква: {letter.toUpperCase()}</p>}<div className="entry"><input value={word} onChange={e=>setWord(e.target.value)} placeholder="Введите существительное" onKeyDown={e=>e.key==="Enter"&&send()}/><button onClick={send} disabled={!id||busy}>Ответить</button></div><button className="giveup" onClick={surrender} disabled={!id}>Сдаться</button><div className="history">{history.map((w,i)=><span key={i}>{w}</span>)}</div></section>
 <footer>Профиль и таблица лидеров подключаются после настройки базы пользователей и публикации приложения.</footer></main>
}
createRoot(document.getElementById("root")).render(<App/>);
