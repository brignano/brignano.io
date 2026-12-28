"use client";

import { useState } from "react";
import { SITE_NAME } from "@/lib/constants";
import styles from "./deck.module.css";
import Frame from "./frame";
import { place } from "./place";

// What `npx brignano` prints (brignano/card).
const LINES = ["Principal Software Engineer", "", "LinkedIn  /in/brignano", "GitHub    /brignano", "Email     hi@brignano.io"];

/** A business card you run. */
export default function Card() {
  const [ran, setRan] = useState(false);
  return (
    <Frame
      slug="card"
      step={ran ? 1 : 0}
      head={ran ? "Nice to meet you." : "Go on, run it."}
      line={ran ? "It works in any terminal." : "One line, in any terminal."}
      link="Get it on npm"
    >
      <div className={styles.shell}>
        <p>$ {ran ? "npx brignano" : <span className={styles.typed}>npx brignano</span>}</p>
        {ran ? (
          <div className={styles.ascii}>
            <em>@brignano</em>
            {[<b key="name">{SITE_NAME}</b>, ...LINES].map((text, i) => (
              <span key={i} style={{ animationDelay: `${0.12 + i * 0.13}s` }}>{text || "\u00a0"}</span>
            ))}
          </div>
        ) : (
          <button type="button" data-go className={`${styles.sign} ${styles.wide}`} style={place(200, 118)} onClick={() => setRan(true)}>
            <span>Run it</span>
          </button>
        )}
      </div>
    </Frame>
  );
}
