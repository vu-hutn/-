import express from "express";
import crypto from "node:crypto";
import { loadDictionary, dictionaryStats } from "./dictionary.js";
import { createGame, playWord, botMove } from "./game.js";
const app = express(); app.use(express.json());
const dict = loadDictionary();
const games = new Map();
const PORT = process.env.PORT || 3001;
function verifyTelegram(initData) {
  const token = process.env.BOT_TOKEN;
  if (!token || !initData) return false;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash"); params.delete("hash");
  const check = [...params.entries()].sort(([a],[b]) => a.localeCompare(b)).map(([k,v])=>`${k}=${v}`).join("\n");
  const secret = crypto.createHmac("sha256","WebAppData").update(token).digest();
  const expected = crypto.createHmac("sha256",secret).update(check).digest("hex");
  return hash && crypto.timingSafeEqual(Buffer.from(hash),Buffer.from(expected));
}
app.get("/api/status", (_req,res)=>res.json({ok:true, letters:dictionaryStats(dict)}));
app.post("/api/game", (req,res)=>{
  const { initData, level="easy" } = req.body || {};
  if (!verifyTelegram(initData)) return res.status(401).json({error:"Откройте игру через Telegram-бота."});
  const id = crypto.randomUUID(); const game = createGame(dict,level); games.set(id,game);
  res.json({id,game});
});
app.post("/api/word", (req,res)=>{
  const {initData,id,word} = req.body || {};
  if (!verifyTelegram(initData)) return res.status(401).json({error:"Не удалось проверить Telegram."});
  const game = games.get(id); if (!game || game.finished) return res.status(404).json({error:"Игра не найдена."});
  try { playWord(game,word,dict); const reply = botMove(game,dict); res.json({game,reply}); }
  catch(e) { res.status(400).json({error:e.message}); }
});
app.post("/api/surrender", (req,res)=>{
  const {initData,id} = req.body || {};
  if (!verifyTelegram(initData)) return res.status(401).json({error:"Не удалось проверить Telegram."});
  const game=games.get(id); if(!game) return res.status(404).json({error:"Игра не найдена."});
  game.finished=true; res.json({game});
});
app.use(express.static("dist"));
app.listen(PORT,()=>console.log(`API listening on ${PORT}; dictionary entries: ${Object.values(dict).reduce((a,b)=>a+b.length,0)}`));