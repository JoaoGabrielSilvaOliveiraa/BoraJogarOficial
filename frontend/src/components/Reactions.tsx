import { useState } from "react";
import { eyes, mouths, frames, extras, emotes } from "../data/emotes.js";
import { phrases, faces } from "../data/phrases.js";
import { makeFace, makePhrase, pickAnother } from "../domain/reactions.js";
import { Copy, Tabs } from "./Shared";

function List({ messages }: { messages: string[] }) {
  return (
    <ul className="plist">
      {messages.map((message, index) => (
        <li key={index}>
          <span>{message}</span>
          <Copy text={message} />
        </li>
      ))}
    </ul>
  );
}
type Category = [string, string[]];
const emojiGroups = emotes as Category[];
const phraseGroups = phrases as Category[];
const options = [eyes, mouths, frames, extras];
export function Emotes() {
  const [group, choose] = useState("0");
  const [values, setValues] = useState(options.map((list) => list[0]));
  const result = makeFace(values[0], values[1], values[2], values[3]);
  return (
    <div id="l-emo">
      <section className="glass">
        <h3>Monte sua cara</h3>
        <div className="row face4">
          {options.map((list, index) => (
            <label key={index}>
              {["Olhos", "Boca", "Jeito", "Extra"][index]}
              <select
                value={values[index]}
                onChange={(e) =>
                  setValues(
                    values.map((v, i) => (i === index ? e.target.value : v)),
                  )
                }
              >
                {list.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="mrow">
          <div className="bubble" id="fout">
            {result}
          </div>
          <Copy text={result} />
          <button
            className="del"
            onClick={() =>
              setValues(options.map((list, i) => pickAnother(list, values[i])))
            }
          >
            Aleatório
          </button>
        </div>
      </section>
      <section className="glass">
        <Tabs
          label="Tipos de emote"
          items={emojiGroups.map(([title], i) => [String(i), title])}
          value={group}
          change={choose}
        />
        <List messages={emojiGroups[+group][1]} />
      </section>
    </div>
  );
}

export function Phrases() {
  const [group, choose] = useState("0");
  const [nick, setNick] = useState("");
  const [champ, setChamp] = useState("");
  const [face, setFace] = useState(false);
  const patterns = phraseGroups[+group][1];
  const [current, setCurrent] = useState(patterns[0]);
  const format = (phrase: string) => makePhrase(phrase, nick, champ, face);
  return (
    <div className="meme">
      <section className="glass">
        <Tabs
          label="Situação"
          items={phraseGroups.map(([title], i) => [String(i), title])}
          value={group}
          change={(value) => {
            choose(value);
            setCurrent(phraseGroups[+value][1][0]);
          }}
        />
        <label>
          Nick
          <input
            type="text"
            maxLength={24}
            value={nick}
            onChange={(e) => setNick(e.target.value)}
          />
        </label>
        <label>
          Campeão
          <input
            type="text"
            maxLength={24}
            value={champ}
            onChange={(e) => setChamp(e.target.value)}
          />
        </label>
        <label className="chk">
          <input
            type="checkbox"
            checked={face}
            onChange={(e) => setFace(e.target.checked)}
          />
          Adicionar uma carinha
        </label>
        <div className="label">Carinhas pra copiar</div>
        <div className="kao">
          {faces.map((f) => (
            <Copy key={f} text={f} label={f} />
          ))}
        </div>
      </section>
      <section className="glass">
        <div className="bubble">{format(current)}</div>
        <div className="mrow">
          <Copy text={format(current)} />
          <button
            className="del"
            onClick={() => setCurrent(pickAnother(patterns, current))}
          >
            Sortear outra
          </button>
        </div>
        <List messages={patterns.map(format)} />
      </section>
    </div>
  );
}
