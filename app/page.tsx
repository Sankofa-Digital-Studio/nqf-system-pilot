"use client";

import { InvestorModal } from "@/components/investor/InvestorModal";
import { Form4MatrixModal } from "@/components/common/Form4MatrixModal";
import { OnboardingWizardModal } from "@/components/common/OnboardingWizardModal";
import PilotLogin from "@/components/PilotLogin";
import ModuleCalendar from "@/components/ModuleCalendar";
import { useRouter } from "next/navigation";
import PilotDemo from "@/components/PilotDemo";
import { MetricCard } from "@/components/common/MetricCard";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  LearnerWorkspace,
  type Requester,
} from "@/components/learner/Bridge5Workspace";
import {
  modules,
  practicalCriteria,
  type Identity,
} from "@/lib/bridge5-curriculum";
import "./bridge5.css";

type QueueItem = {
  id: string;
  learner: string;
  activity: string;
  automatic: number;
  evidence: string;
  rubric: string | null;
  review: string | null;
  similarity: number;
};
type Assessor = { id: string; name: string };
type StaffData = {
  queue?: QueueItem[];
  counts?: { learners: number; baselines: number };
  assessors?: Assessor[];
  assigned?: Record<string, string[]>;
};
const roleName = {
  learner: "Learner",
  lecturer: "Lecturer",
  assessor: "Assessor",
  provider: "Provider",
};
const messageFor = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong. Try again.";

async function responseData<T>(response: Response) {
  const data = (await response.json().catch(() => ({}))) as {
    message?: string;
  };
  if (!response.ok)
    throw Object.assign(
      new Error(
        data.message ?? "Bridge5 is temporarily unavailable. Try again.",
      ),
      { status: response.status },
    );
  return data as T;
}

export default function Home() {
  const [account, setAccount] = useState<Identity | null>(null);
  const [starting, setStarting] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [demo, setDemo] = useState(false);
  const sessionChannel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/session", { cache: "no-store", signal: controller.signal })
      .then(responseData<{ identity: Identity | null }>)
      .then((data) => {
        if (!controller.signal.aborted) {
          setAccount(data.identity);
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) setError(messageFor(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) setStarting(false);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel("bridge5-session");
    sessionChannel.current = channel;
    channel.onmessage = () => {
      setAccount(null);
      setDemo(false);
      setError("The account changed in another tab. Sign in to continue here.");
    };
    return () => {
      sessionChannel.current = null;
      channel.close();
    };
  }, []);

  const accountId = account?.id;
  useEffect(() => {
    if (!accountId) return;
    const controller = new AbortController();
    async function verify() {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/session", {
          cache: "no-store",
          signal: controller.signal,
        });
        const current = await responseData<{ identity: Identity | null }>(res);
        if (!controller.signal.aborted && current.identity?.id !== accountId) {
          setAccount(null);
          setError("Your session changed. Sign in again.");
        }
      } catch {
        // An interrupted connection must not discard in-memory edits.
      }
    }
    document.addEventListener("visibilitychange", verify);
    window.addEventListener("online", verify);
    window.addEventListener("pageshow", verify);
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", verify);
      window.removeEventListener("online", verify);
      window.removeEventListener("pageshow", verify);
    };
  }, [accountId]);
  const request = useCallback<Requester>(
    async (query = "", data) => {
      const response = await fetch("/api/learning" + query, {
        cache: "no-store",
        headers: {
          "x-bridge5-account": accountId ?? "",
          ...(data ? { "Content-Type": "application/json" } : {}),
        },
        ...(data ? { method: "POST", body: JSON.stringify(data) } : {}),
      }).catch(() => {
        throw new Error(
          data
            ? "Save not confirmed. Keep this page open, reconnect and check your work before retrying."
            : "Cannot load your work. Check your connection and try again.",
        );
      });
      if (response.status === 401) {
        setAccount(null);
        setError("Your session ended. Sign in again to continue.");
      }
      return responseData(response);
    },
    [accountId],
  );

  async function login(email: string, password: string) {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await responseData<{ identity: Identity }>(response);
      setAccount(data.identity);
      sessionChannel.current?.postMessage("changed");
      setDemo(false);
    } catch (error) {
      setError(messageFor(error));
    } finally {
      setPending(false);
    }
  }

  async function logout() {
    setPending(true);
    setError("");
    try {
      await responseData(await fetch("/api/session", { method: "DELETE" }));
      setAccount(null);
      sessionChannel.current?.postMessage("changed");
    } catch (error) {
      setError(messageFor(error));
    } finally {
      setPending(false);
    }
  }

  useEffect(() => {
    if (!account) return;
    let timer: ReturnType<typeof setTimeout>;
    function reset() {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        setAccount(null);
        setError("Session locked after ten minutes of inactivity.");
        try {
          await responseData(await fetch("/api/session", { method: "DELETE" }));
          sessionChannel.current?.postMessage("changed");
        } catch {
          setError(
            "Session hidden. Reconnect and sign out before sharing this device.",
          );
        }
      }, 600000);
    }
    const events = ["keydown", "pointerdown", "touchstart", "scroll"];
    events.forEach((name) =>
      window.addEventListener(name, reset, { passive: true }),
    );
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, reset));
    };
  }, [account]);
  if (starting) return <p role="status">Opening Bridge5…</p>;
  if (!account)
    return demo ? (
      <PilotDemo exit={() => setDemo(false)} />
    ) : (
      <PilotLogin
        issued
        explore={() => setDemo(true)}
        accounts={[]}
        login={login}
        busy={pending}
        feedback={error}
        feedbackTone="error"
      />
    );
  const common = { account, logout, error };
  return account.role === "learner" ? (
    <LearnerWorkspace
      key={account.id}
      request={request}
      frame={(view, go, locked, content) => (
        <Shell
          {...common}
          view={view}
          items={learnerItems}
          navigate={(id) => {
            if (!locked) go(id as typeof view);
          }}
          locked={locked}
        >
          {content}
        </Shell>
      )}
    />
  ) : (
    <Shell
      key={account.id}
      {...common}
      view="workspace"
      items={[["workspace", staffTitles[account.role]]]}
      navigate={() => document.getElementById("bridge5-content")?.focus()}
    >
      <StaffWorkspace account={account} request={request} />
    </Shell>
  );
}
const learnerItems = [
  ["today", "Command centre"],
  ["study", "Learning path"],
  ["feedback", "Evidence & feedback"],
  ["wil", "WIL plan"],
];
const staffTitles = {
  lecturer: "Marking queue",
  assessor: "Evidence review",
  provider: "Cohort overview",
};
function Shell({
  account,
  logout,
  error,
  view,
  items,
  navigate,
  locked,
  children,
}: {
  account: Identity;
  logout: () => Promise<void>;
  error: string;
  view: string;
  items: string[][];
  navigate: (id: string) => void;
  locked?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const user = {
    ...account,
    initials: account.name
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join(""),
  };
  const [investorOpen, setInvestorOpen] = useState(false),
    [form4Open, setForm4Open] = useState(false),
    [wizardOpen, setWizardOpen] = useState(false),
    [info, setInfo] = useState(false),
    [profileOpen, setProfileOpen] = useState(false),
    [online, setOnline] = useState(true),
    [theme, setTheme] = useState("light"),
    [mobileMenu, setMobileMenu] = useState(false),
    [navCollapsed, setNavCollapsed] = useState(false),
    [calendarOpen, setCalendarOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLElement | null>(null),
    profileMenuRef = useRef<HTMLDivElement | null>(null);
  function chooseTheme(value: string) {
    setTheme(value);
    document.documentElement.dataset.theme = value;
    try {
      localStorage.setItem("b5-theme", value);
    } catch {}
  }
  function route(id: string) {
    setMobileMenu(false);
    navigate(id);
    requestAnimationFrame(() =>
      document.getElementById("bridge5-content")?.focus(),
    );
  }
  useEffect(() => {
    const status = () => setOnline(navigator.onLine);
    const init = setTimeout(() => {
      status();
      try {
        chooseTheme(localStorage.getItem("b5-theme") || "light");
      } catch {}
    }, 0);
    window.addEventListener("online", status);
    window.addEventListener("offline", status);
    return () => {
      clearTimeout(init);
      window.removeEventListener("online", status);
      window.removeEventListener("offline", status);
    };
  }, []);
  useEffect(() => {
    if (!mobileMenu) return;
    const panel = mobileMenuRef.current,
      previous = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    panel?.querySelector<HTMLElement>("button")?.focus();
    function keys(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileMenu(false);
      if (event.key === "Tab" && panel) {
        const items = Array.from(
          panel.querySelectorAll<HTMLElement>("button:not([disabled])"),
        );
        if (!items.length) return;
        const first = items[0],
          last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    window.addEventListener("keydown", keys);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", keys);
      previous?.focus();
    };
  }, [mobileMenu]);
  useEffect(() => {
    if (!profileOpen) return;
    function outside(event: PointerEvent) {
      if (!profileMenuRef.current?.contains(event.target as Node))
        setProfileOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setProfileOpen(false);
    }
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape);
    };
  }, [profileOpen]);
  return (
    <div className={"shell " + (navCollapsed ? "nav-collapsed" : "")}>
      <aside>
        <button
          className="nav-collapse"
          onClick={() => setNavCollapsed(!navCollapsed)}
          aria-label={
            navCollapsed ? "Expand navigation" : "Collapse navigation"
          }
          data-tooltip={
            navCollapsed ? "Expand navigation" : "Collapse navigation"
          }
        >
          <span aria-hidden="true">{navCollapsed ? "›" : "‹"}</span>
        </button>
        <div className="brand">
          <b>B5</b>
          <div>
            Bridge<strong>5</strong>
            <small>Systems Support 48573 · legacy</small>
          </div>
        </div>
        <nav aria-label={user.role + " workspace"}>
          {items.map(([id, label], i) => (
            <button
              className={view === id ? "active" : ""}
              disabled={locked}
              onClick={() => route(id)}
              key={id}
              data-tooltip={label}
              aria-label={label}
            >
              <span className="nav-icon-wrap">
                <span className="nav-icon" aria-hidden="true">
                  {["⌂", "▤", "✦", "●", "◆", "✓", "?"][i % 7]}
                </span>
              </span>
              <b className="nav-label">{label}</b>
            </button>
          ))}
          <button
            className="calendar-nav"
            onClick={() => setCalendarOpen(true)}
            data-tooltip="Current-module calendar"
            aria-label="Open current-module calendar"
          >
            <span className="nav-icon-wrap">
              <span className="nav-icon" aria-hidden="true">
                ▦
              </span>
            </span>
            <b className="nav-label">Calendar</b>
          </button>
        </nav>
        <div className="demo">
          <strong>FORMATIVE PILOT</strong>
          <p>Private account · no official results</p>
        </div>
        <div className="user">
          <b>{user.initials}</b>
          <div>
            <strong>{user.name}</strong>
            <small>{user.role} account</small>
          </div>
          <button
            onClick={() => logout()}
            aria-label="Log out"
            data-tooltip="Log out"
          >
            ↪
          </button>
        </div>
      </aside>
      <section className="main">
        <header>
          <div>
            <p className="kicker">PILOT — NOT ACCREDITED DELIVERY</p>
            <h1>{items.find((x) => x[0] === view)?.[1]}</h1>
          </div>
          <div className="header-actions">
            {user.role === "provider" ? (
              <>
                <button
                  onClick={() => setInvestorOpen(true)}
                  style={{
                    border: "none",
                    background: "#124d43",
                    color: "#caec6b",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: 900,
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(18,77,67,0.2)",
                  }}
                >
                  Seed Model (R300k) ★
                </button>
                <button
                  onClick={() => setForm4Open(true)}
                  style={{
                    border: "1px solid #cfdad6",
                    background: "#ffffff",
                    color: "#124d43",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  QCTO Form 4
                </button>
                <a
                  href="/manifests"
                  style={{
                    textDecoration: "none",
                    background: "#143f39",
                    color: "#caec6b",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: 800,
                  }}
                >
                  Admin Portal
                </a>
              </>
            ) : null}
            <a
              href="/stakeholders"
              style={{
                textDecoration: "none",
                background: "#124d43",
                color: "#caec6b",
                padding: "7px 14px",
                borderRadius: "8px",
                fontSize: "11px",
                fontWeight: 900,
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                boxShadow: "0 2px 8px rgba(18,77,67,0.25)",
                border: "1px solid rgba(202,236,107,0.3)",
              }}
            >
              <span style={{ fontSize: "13px" }}>🏛</span> Stakeholder &amp;
              Investor Suite →
            </a>
            <button
              onClick={() => setWizardOpen(true)}
              style={{
                border: "1px solid rgba(202,236,107,0.35)",
                background: "rgba(202,236,107,0.12)",
                color: "#caec6b",
                padding: "6px 12px",
                borderRadius: "6px",
                fontSize: "11px",
                fontWeight: 800,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
              }}
              title="Take guided pilot tutorial"
            >
              <span>🎓</span> Quick Tour
            </button>
            <span
              className={online ? "network online" : "network offline"}
              title={online ? "Connected" : "Offline · reconnect to save"}
            >
              <i />
              {online ? "Online" : "Offline"}
            </span>
            <span className="saved">
              <i />
              Signed in
            </span>
            <button
              className="info-button"
              onClick={() => setInfo(true)}
              aria-label="View legacy qualification scope"
              data-tooltip="Qualification scope"
            >
              i
            </button>
            <button
              className="mobile-menu-trigger"
              onClick={() => setMobileMenu(true)}
              aria-expanded={mobileMenu}
              aria-controls="mobile-role-navigation"
              aria-label="Open navigation"
              data-tooltip="Open navigation"
            >
              <span />
              <span />
              <span />
            </button>
            <div
              ref={profileMenuRef}
              className="profile-menu"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node))
                  setProfileOpen(false);
              }}
            >
              <button
                className="profile-trigger settings-trigger"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-expanded={profileOpen}
                aria-label="Open profile and appearance settings"
                data-tooltip="Profile and appearance"
              >
                <b>{user.initials}</b>
                <i aria-hidden="true">⚙</i>
              </button>
              {profileOpen && (
                <section
                  className="profile-popover"
                  aria-label="Profile and appearance"
                >
                  <button
                    className="profile-close"
                    onClick={() => setProfileOpen(false)}
                    aria-label="Close profile menu"
                    data-tooltip="Close profile menu"
                  >
                    ×
                  </button>
                  <strong>{user.name}</strong>
                  <small>{user.role}</small>
                  <p>Appearance</p>
                  <div className="theme-grid">
                    {["light", "dark", "ocean", "sand"].map((value) => (
                      <button
                        className={theme === value ? "active" : ""}
                        onClick={() => chooseTheme(value)}
                        key={value}
                        data-tooltip={"Use " + value + " theme"}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                  <button
                    className="logout-button"
                    onClick={() => logout()}
                    data-tooltip="Sign out"
                  >
                    Log out
                  </button>
                </section>
              )}
            </div>
          </div>
        </header>
        <div className="b5-app">
          {error && (
            <p role="alert" className="b5-error">
              {error}
            </p>
          )}
          {!online && (
            <p className="b5-notice" role="status">
              Offline. Keep this page open and retry saving when connected.
            </p>
          )}
          {children}
        </div>
      </section>
      {mobileMenu && (
        <div
          className="mobile-nav-backdrop"
          onClick={() => setMobileMenu(false)}
        >
          <nav
            ref={mobileMenuRef}
            id="mobile-role-navigation"
            className="mobile-nav-panel"
            role="dialog"
            aria-modal="true"
            aria-label={user.role + " navigation"}
            onClick={(event) => event.stopPropagation()}
          >
            <header>
              <div>
                <small>{user.role} workspace</small>
                <strong>Navigate Bridge5</strong>
              </div>
              <button
                onClick={() => setMobileMenu(false)}
                aria-label="Close navigation"
              >
                ×
              </button>
            </header>
            <div>
              {items.map(([id, label], index) => (
                <button
                  className={view === id ? "active" : ""}
                  aria-current={view === id ? "page" : undefined}
                  disabled={locked}
                  onClick={() => route(id)}
                  key={id}
                >
                  <span>{["⌂", "▤", "✦", "●", "◆", "✓", "?"][index % 7]}</span>
                  <b>{label}</b>
                  {view === id && <i>Current</i>}
                </button>
              ))}
            </div>
            <footer>
              <b>{user.initials}</b>
              <span>
                <strong>{user.name}</strong>
                <small>
                  {online
                    ? "Online · save before leaving"
                    : "Offline · reconnect to save"}
                </small>
              </span>
            </footer>
            <button
              type="button"
              onClick={() => {
                setMobileMenu(false);
                void logout();
              }}
            >
              Log out
            </button>
            {user.role === "provider" && (
              <>
                <button
                  onClick={() => {
                    setMobileMenu(false);
                    setInvestorOpen(true);
                  }}
                >
                  Seed model
                </button>
                <button
                  onClick={() => {
                    setMobileMenu(false);
                    setForm4Open(true);
                  }}
                >
                  QCTO Form 4
                </button>
                <button onClick={() => router.push("/manifests")}>
                  Admin portal
                </button>
              </>
            )}
            <button onClick={() => router.push("/stakeholders")}>
              Stakeholder suite
            </button>
            <button
              onClick={() => {
                setMobileMenu(false);
                setWizardOpen(true);
              }}
            >
              Quick tour
            </button>
            <button
              className="mobile-calendar"
              onClick={() => {
                setMobileMenu(false);
                setCalendarOpen(true);
              }}
            >
              <span aria-hidden="true">▦</span>Current-module calendar
            </button>
          </nav>
        </div>
      )}
      {info && (
        <div className="info-backdrop" onClick={() => setInfo(false)}>
          <section
            className="info-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="legacy-info-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="info-close"
              onClick={() => setInfo(false)}
              aria-label="Close qualification information"
              data-tooltip="Close qualification information"
            >
              ×
            </button>
            <p className="kicker">QUALIFICATION SCOPE</p>
            <h2 id="legacy-info-title">Systems Support 48573 · legacy</h2>
            <p>
              National Certificate: IT Systems Support 48573. SAQA records no
              formal replacement. Computer Technician 101408 is reserved for the
              next mapping.
            </p>
            <div className="info-facts">
              <b>What this pilot does</b>
              <span>
                Demonstrates a legacy-first learner, lecturer, assessor and
                provider journey using formative evidence.
              </span>
              <b>What it does not do</b>
              <span>
                It does not award a qualification, issue an official result or
                claim that 101408 is a formal replacement.
              </span>
              <b>Real in this pilot</b>
              <span>
                Routes, prerequisite blocks, labs, scoring, feedback, lecturer
                signals and server-saved drafts.
              </span>
              <b>Simulated or omitted</b>
              <span>
                Official enrolment, uploads, signatures, moderation,
                certification and production notifications.
              </span>
            </div>
          </section>
        </div>
      )}
      <ModuleCalendar
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
      />
      <InvestorModal
        isOpen={investorOpen}
        onClose={() => setInvestorOpen(false)}
      />
      <Form4MatrixModal
        isOpen={form4Open}
        onClose={() => setForm4Open(false)}
      />
      <OnboardingWizardModal
        isOpen={wizardOpen}
        onClose={() => setWizardOpen(false)}
      />
    </div>
  );
}
function StaffWorkspace({
  account,
  request,
}: {
  account: Identity;
  request: Requester;
}) {
  const [state, setState] = useState<StaffData | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "reviewed">("all");
  const selected = state?.queue?.find((item) => item.id === selectedId);
  const queue = state?.queue ?? [];
  const shown = queue.filter(
    (item) =>
      filter === "all" ||
      (filter === "reviewed" ? !!item.rubric : !item.rubric),
  );

  useEffect(() => {
    let active = true;
    request<StaffData>()
      .then((data) => {
        if (active) setState(data);
      })
      .catch((error) => {
        if (active) setError(messageFor(error));
      });
    return () => {
      active = false;
    };
  }, [request]);

  async function refresh() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const data = await request<StaffData>();
      setState(data);
      setSelectedId((current) =>
        data.queue?.some((item) => item.id === current) ? current : null,
      );
    } catch (error) {
      setError(messageFor(error));
    } finally {
      setBusy(false);
    }
  }

  async function review(rubric: number[], review: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      setState(
        await request<StaffData>("", {
          action: "review",
          id: selected?.id,
          rubric,
          review,
        }),
      );
      setNotice("Feedback released to the learner.");
    } catch (error) {
      setError(messageFor(error));
    } finally {
      setBusy(false);
    }
  }

  async function assign(assessor: string, assigned: boolean) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      setState(
        await request<StaffData>("", {
          action: "assign_assessor",
          id: selected?.id,
          assessor,
          assigned,
        }),
      );
      setNotice(
        assigned
          ? "Assessment assignment saved."
          : "Assessment assignment removed.",
      );
    } catch (error) {
      setError(messageFor(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main tabIndex={-1} className="b5-main" id="bridge5-content">
      <div className="b5-heading b5-split">
        <div>
          <p className="b5-label">{roleName[account.role]} workspace</p>
          <h1>
            {account.role === "provider"
              ? "Cohort overview"
              : "Practical evidence"}
          </h1>
          <p>
            {account.role === "provider"
              ? "Baseline completion across your assigned cohort."
              : account.role === "assessor"
                ? "View the reviewed evidence assigned to you for this pilot."
                : "Review submitted practical work and assign it to an assessor in your cohort."}
          </p>
        </div>
        <button
          className="b5-button b5-outline"
          type="button"
          disabled={busy}
          onClick={refresh}
        >
          Refresh
        </button>
      </div>
      {error && (
        <p className="b5-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="b5-notice" role="status">
          {notice}
        </p>
      )}
      {!state && !error && <p role="status">Loading workspace…</p>}
      {state?.counts && (
        <div className="b5-summary b5-two">
          <MetricCard label="Active learners" value={state.counts.learners} />
          <MetricCard
            label="Baselines completed"
            value={state.counts.baselines + " of " + state.counts.learners}
          />
        </div>
      )}
      {selected ? (
        <Practical
          key={selected.id}
          item={selected}
          canReview={account.role === "lecturer"}
          busy={busy}
          assessors={state?.assessors ?? []}
          assigned={state?.assigned?.[selected.id] ?? []}
          close={() => {
            setSelectedId(null);
            setNotice("");
          }}
          review={review}
          assign={assign}
        />
      ) : (
        state?.queue && (
          <>
            {queue.length > 0 && account.role === "lecturer" && (
              <div
                className="b5-actions b5-queue-filters"
                role="group"
                aria-label="Filter evidence by status"
              >
                {(
                  [
                    ["all", "All submissions"],
                    ["pending", "Awaiting review"],
                    ["reviewed", "Reviewed"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={filter === id}
                    className="b5-button b5-outline"
                    onClick={() => setFilter(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {shown.length ? (
              <ul
                className="b5-queue"
                aria-label="Practical evidence submissions"
              >
                {shown.map((item) => {
                  const studyModule = modules.find((module) =>
                    item.activity.startsWith(module.id + "."),
                  );
                  const assessorCount = state.assigned?.[item.id]?.length ?? 0;
                  return (
                    <li className="b5-card b5-queue-row" key={item.id}>
                      <div>
                        <h2>{item.learner}</h2>
                        <p>{studyModule?.title}</p>
                      </div>
                      <div>
                        <strong>
                          {item.rubric ? "Reviewed" : "Awaiting review"}
                        </strong>
                        {account.role === "lecturer" && item.rubric && (
                          <p>
                            {assessorCount
                              ? assessorCount +
                                (assessorCount === 1
                                  ? " assessor assigned"
                                  : " assessors assigned")
                              : "Ready to assign"}
                          </p>
                        )}
                        {!!item.similarity && (
                          <small>Matching evidence text</small>
                        )}
                      </div>
                      <button
                        type="button"
                        className="b5-button b5-outline"
                        onClick={() => {
                          setSelectedId(item.id);
                          setNotice("");
                        }}
                        aria-label={
                          "Open " +
                          (studyModule?.title ?? "practical") +
                          " evidence for " +
                          item.learner
                        }
                      >
                        Open evidence
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <section className="b5-card">
                <h2>
                  {queue.length
                    ? "No submissions match this filter"
                    : "No submissions to view yet"}
                </h2>
                <p>
                  {queue.length
                    ? "Choose another status to see more submissions."
                    : account.role === "assessor"
                      ? "Reviewed evidence appears here when a lecturer assigns it to you."
                      : "Practical evidence appears here when learners in your cohort submit it."}
                </p>
              </section>
            )}
          </>
        )
      )}
    </main>
  );
}

function Practical({
  item,
  canReview,
  busy,
  assessors,
  assigned,
  close,
  review,
  assign,
}: {
  item: QueueItem;
  canReview: boolean;
  busy: boolean;
  assessors: Assessor[];
  assigned: string[];
  close: () => void;
  review: (rubric: number[], feedback: string) => void;
  assign: (assessor: string, assigned: boolean) => void;
}) {
  const [scores, setScores] = useState<string[]>(["", "", ""]);
  const [feedback, setFeedback] = useState("");
  const [assessor, setAssessor] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const existing = item.rubric ? (JSON.parse(item.rubric) as number[]) : null;
  const remaining = assessors.filter(
    (candidate) => !assigned.includes(candidate.id),
  );
  const current = assessors.filter((candidate) =>
    assigned.includes(candidate.id),
  );
  const total = existing
    ? item.automatic + existing.reduce((sum, points) => sum + points, 0)
    : null;
  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <section className="b5-card b5-assessment">
      <button
        type="button"
        className="b5-button b5-outline"
        onClick={close}
        disabled={busy}
      >
        Back to queue
      </button>
      <h2 ref={heading} tabIndex={-1}>
        {item.learner}
      </h2>
      <p>
        Structured questions · {item.automatic}/40
        {total === null ? "" : " · Released score " + total + "%"}
      </p>
      {!!item.similarity && (
        <p className="b5-notice">
          Another learner in this cohort submitted matching text for this
          activity. Ask the learner to explain their work and check for common
          templates before drawing a conclusion. Their score is unchanged.
        </p>
      )}
      <h3>Submitted evidence</h3>
      <p className="b5-evidence">{item.evidence}</p>
      {existing ? (
        <>
          <h3>Released feedback</h3>
          <ul>
            {practicalCriteria.map((criterion, index) => (
              <li key={criterion.id}>
                {criterion.label} · {existing[index]}/20
              </li>
            ))}
          </ul>
          <p>{item.review}</p>
          {canReview && (
            <section className="b5-assignment">
              <h3>Assessor access</h3>
              {current.length > 0 && (
                <ul>
                  {current.map((candidate) => (
                    <li key={candidate.id}>
                      <span>{candidate.name}</span>
                      <button
                        className="b5-text-button"
                        type="button"
                        disabled={busy}
                        onClick={() => assign(candidate.id, false)}
                        aria-label={"Remove access for " + candidate.name}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {remaining.length > 0 ? (
                <form
                  className="b5-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    assign(assessor, true);
                    setAssessor("");
                  }}
                >
                  <label>
                    Choose an assessor
                    <select
                      required
                      value={assessor}
                      onChange={(event) => setAssessor(event.target.value)}
                    >
                      <option value="">Select a cohort assessor</option>
                      {remaining.map((candidate) => (
                        <option key={candidate.id} value={candidate.id}>
                          {candidate.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="b5-button"
                    type="submit"
                    disabled={busy || !assessor}
                  >
                    Assign reviewed evidence
                  </button>
                </form>
              ) : (
                <p>
                  {current.length
                    ? "All active assessors in this cohort have access."
                    : "No active assessors are assigned to this cohort."}
                </p>
              )}
            </section>
          )}
        </>
      ) : (
        canReview && (
          <form
            className="b5-form"
            onSubmit={(event) => {
              event.preventDefault();
              review(scores.map(Number), feedback);
            }}
          >
            <p>
              Use 0 for missing evidence, 10 for a partial demonstration and 20
              for a complete demonstration. Explain intermediate marks in the
              feedback.
            </p>
            {practicalCriteria.map((criterion, index) => (
              <label key={criterion.id}>
                {criterion.label}
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={20}
                  step={1}
                  required
                  disabled={busy}
                  value={scores[index]}
                  onChange={(event) =>
                    setScores((previous) =>
                      previous.map((value, scoreIndex) =>
                        scoreIndex === index ? event.target.value : value,
                      ),
                    )
                  }
                />
              </label>
            ))}
            <label>
              Feedback and next step
              <textarea
                required
                disabled={busy}
                minLength={10}
                maxLength={3000}
                rows={4}
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
              />
            </label>
            <button type="submit" className="b5-button" disabled={busy}>
              {busy ? "Releasing…" : "Release formative feedback"}
            </button>
          </form>
        )
      )}
    </section>
  );
}
