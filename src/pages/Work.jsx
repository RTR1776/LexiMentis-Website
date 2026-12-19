import React, { useState, useRef, useEffect } from "react";
import Header from "../components/layout/Header";
import { Helmet } from "react-helmet";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
  Play,
  Maximize2,
  ArrowRight,
} from "lucide-react";
import "./Work.css";

const projects = [
  {
    title: "Morning Docket",
    category: "Business automation",
    cover: "docket",
    url: "/showcase/docket.htm",
    action: "Read the brief",
    note: "Recorded extraction · Fictional business",
    description:
      "See how a missing insurance certificate holds up a $38,400 payment. Open the source email and review the proposed reply.",
  },
  {
    title: "Battle of Franklin",
    category: "Interactive history",
    cover: "battle",
    url: "/showcase/franklin/index.htm",
    action: "Explore the map",
    note: "November 30, 1864 · Interactive reconstruction",
    description:
      "Follow five chapters of the battle on a map of Franklin, Tennessee. Pause the timeline to compare troop movements with eyewitness accounts.",
  },
  {
    title: "OOTP Analytics",
    category: "Sports analytics",
    cover: "pt",
    url: "/showcase/ootp.htm",
    action: "Open PT Card Lab",
    note: "Independent projection tool · Sample ratings",
    description:
      "Adjust a hitter’s power or a pitcher’s control and see how their projected performance changes across baseball eras.",
  },
  {
    title: "Family Archive",
    category: "Genealogy",
    cover: "fam",
    url: "/showcase/family/start.htm",
    action: "Explore archive",
    note: "Sample collection · Six fictional people",
    description:
      "Follow Ada Whitcomb through the family tree, see who was alive in 1920, or compare two lives side by side. This edition opens the archive’s fictional collection.",
  },
  {
    title: "Souswise",
    category: "Restaurant operations",
    cover: "manager",
    action: "View walkthrough",
    description:
      "A restaurant orders six cases of chicken. Only five arrive. Follow the delivery from the receiving phone to a $111.72 credit request on the owner’s dashboard.",
    note: "Captured from the running app · Fictional restaurant",
    steps: [
      [
        "dock1",
        "Check the torn label",
        "The receiving screen flags a fifth case. The label reads “CHICKEN T”. The receiver checks the photo before confirming the contents.",
      ],
      [
        "dock2",
        "Confirm the count",
        "Five cases now match the order for six. The fries are all there. The receiver closes the delivery.",
      ],
      [
        "dock3",
        "Flag the shortage",
        "Souswise marks the order one case short and prepares a credit request for the owner.",
      ],
      [
        "manager",
        "Review the draft",
        "The approval queue shows the invoice, the missing case and the $111.72 credit. The owner decides whether to send it.",
      ],
    ],
  },
  {
    title: "Defense Case Lens",
    category: "Legal technology",
    cover: "lens",
    url: "/showcase/lens/start.htm",
    action: "Open case file",
    note: "Fictional case · Edits stay in this tab",
    description:
      "Review a fictional premises liability case in the case dashboard. Edit party roles, compare document summaries and refine the defense themes. Analysis is preloaded.",
  },
];
const shot = (name) => "/showcase/" + name + ".jpg";
function Walkthrough({ steps }) {
  const [index, set] = useState(0);
  const [image, title, caption] = steps[index];
  return (
    <div className="pg-story">
      <a
        href={shot(image)}
        target="_blank"
        rel="noreferrer"
        aria-label="Open full-size screenshot"
      >
        <img src={shot(image)} alt={title} />
        <Maximize2 size={18} />
      </a>
      <div aria-live="polite">
        <small>
          Step {index + 1} of {steps.length}
        </small>
        <h2>{title}</h2>
        <p>{caption}</p>
        <div className="pg-controls">
          <button disabled={!index} onClick={() => set(index - 1)}>
            <ChevronLeft />
            Back
          </button>
          <button onClick={() => set((index + 1) % steps.length)}>
            {index === steps.length - 1 ? "Replay" : "Next"}
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}

function Viewer({ item, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  return (
    <dialog
      className="pg-view"
      ref={ref}
      onCancel={close}
      aria-label={item.title}
    >
      <div className="pg-strip">
        <strong>{item.title}</strong>
        <span>{item.note}</span>
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            aria-label="Open in new tab"
          >
            New tab <ArrowUpRight size={16} />
          </a>
        )}
        <button onClick={close} aria-label="Close viewer">
          <X />
        </button>
      </div>
      {item.steps ? (
        <Walkthrough steps={item.steps} />
      ) : (
        <iframe
          title={item.title}
          src={item.url}
          referrerPolicy="no-referrer"
          allowFullScreen
        />
      )}
    </dialog>
  );
}

export default function Work() {
  const [item, show] = useState(null);
  const [filter, setFilter] = useState("All projects");
  const video = useRef(null);
  const [started, start] = useState(false);
  useEffect(() => {
    if (window.location.hash === "#case-lens")
      document.getElementById("case-lens")?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, []);
  const shown = projects.filter(
    (p) =>
      filter === "All projects" ||
      (filter === "Walkthroughs" ? p.steps : p.url),
  );
  return (
    <>
      <Header scrolled />
      <div className="portfolio pt-20">
        <Helmet>
          <title>Portfolio | L.J. Cox · LexiMentis</title>
        </Helmet>
        <main className="pg-wrap">
          <section className="pg-feature">
            <div className="pg-film">
              <video
                aria-label="NightShift 0.23.3 official gameplay trailer"
                preload="metadata"
                poster={shot("night")}
                playsInline
                controls={started}
                ref={video}
                onPlay={() => start(true)}
                onEnded={() => {
                  video.current.currentTime = 0;
                  start(false);
                }}
                src="/showcase/nightshift.mp4"
              >
                <track
                  kind="captions"
                  src="/showcase/night.vtt"
                  srcLang="en"
                  label="English"
                />
              </video>
              {!started && (
                <button
                  aria-label="Play official gameplay trailer"
                  onClick={() => {
                    start(true);
                    video.current.play().catch(() => {
                      video.current.controls = true;
                    });
                  }}
                >
                  <Play size={17} fill="currentColor" /> Watch trailer{" "}
                  <span>1:04</span>
                </button>
              )}
            </div>
            <div className="pg-lead">
              <small>L.J. Cox · Portfolio</small>
              <h1>Olathe NightShift</h1>
              <p>
                I built a driving game set in Olathe, Kansas. Ride along on a
                delivery run, switch to the cockpit and step aboard a passenger
                train.
              </p>
              <div className="pg-byline">
                L.J. Cox <span>/</span> Gameplay trailer · v0.23.3
              </div>
            </div>
          </section>
          <section aria-label="More projects">
            <div className="pg-heading">
              <h2>Apps &amp; experiences</h2>
              <div className="pg-filters">
                {["All projects", "Interactive", "Walkthroughs"].map((f) => (
                  <button
                    key={f}
                    aria-pressed={filter === f}
                    onClick={() => setFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="pg-cards">
              {shown.map((p) => (
                <article
                  key={p.title}
                  id={p.cover === "lens" ? "case-lens" : undefined}
                >
                  <img src={shot(p.cover)} alt={p.title + " screen"} />
                  <small>{p.category}</small>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <button
                    onClick={() => {
                      video.current.pause();
                      show(p);
                    }}
                  >
                    {p.action} <ArrowRight size={17} />
                  </button>
                </article>
              ))}
            </div>
          </section>
          <footer>
            <h2>Have a project in mind?</h2>
            <a href="mailto:lj.cox@leximentis.com">
              lj.cox@leximentis.com <ArrowUpRight size={18} />
            </a>
          </footer>
        </main>
        {item && <Viewer item={item} close={() => show(null)} />}
      </div>
    </>
  );
}
