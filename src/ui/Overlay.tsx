import type { StoryBeat } from "../wedding.config";
import { detailCards, wedding } from "../wedding.config";

export function Overlay({
  beat,
  showNames,
  shownDetails,
  onDetails,
}: {
  beat: StoryBeat;
  showNames: boolean;
  shownDetails: number;
  onDetails: () => void;
}) {
  const walking = beat.kind === "walk";
  return (
    <div className="overlay">
      {walking ? null : (
        <header className="topbar">
          <p className="premise">{wedding.premise}</p>
          {beat.kind === "opening" ? (
            <button className="text-link" type="button" onClick={onDetails}>
              View event details
            </button>
          ) : null}
        </header>
      )}
      {walking ? <WalkDetails shown={shownDetails} /> : null}
      <div className="card" key={beat.id}>
        {beat.kind === "opening" ? <Opening /> : null}
        {beat.kind === "meet" && showNames ? <Meet /> : null}
        {beat.kind === "invite" ? <Invite /> : null}
        {beat.kind === "finale" ? <Finale /> : null}
      </div>
    </div>
  );
}

function WalkDetails({ shown }: { shown: number }) {
  const cards = detailCards();
  const visible = cards.slice(0, shown);
  return (
    <div className="corners">
      <div className="corner left">
        {visible.filter((_, index) => index % 2 === 0).map((card) => (
          <Detail key={card.id} card={card} />
        ))}
      </div>
      <div className="corner right">
        {visible.filter((_, index) => index % 2 === 1).map((card) => (
          <Detail key={card.id} card={card} />
        ))}
      </div>
    </div>
  );
}

function Detail({ card }: { card: ReturnType<typeof detailCards>[number] }) {
  return (
    <article className="pop">
      <h2>{card.title}</h2>
      {card.lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {card.href ? (
        <a className="action" href={card.href} target="_blank" rel="noreferrer">
          {card.hrefLabel}
        </a>
      ) : null}
    </article>
  );
}

function Opening() {
  return (
    <p className="scroll-hint">
      <span>{wedding.scrollHint}</span>
    </p>
  );
}

function Meet() {
  return (
    <div className="names">
      <p>{wedding.bride}</p>
      <p>{wedding.groom}</p>
    </div>
  );
}

function Invite() {
  return (
    <h1 className="blessing">
      <span>Your blessings mean a lot!</span>
      <span>Come walk with us to make our event beautiful.</span>
    </h1>
  );
}

function Finale() {
  return (
    <article className="welcome">
      <p className="eyebrow">{wedding.welcome}</p>
      <h1>{wedding.closing}</h1>
      {wedding.rsvp.href ? (
        <a className="action" href={wedding.rsvp.href}>
          {wedding.rsvp.label}
        </a>
      ) : wedding.rsvp.label ? (
        <p className="detail">{wedding.rsvp.label}</p>
      ) : null}
    </article>
  );
}

export function ReadableInvitation() {
  return (
    <main className="readable">
      <p className="eyebrow">{wedding.premise}</p>
      <h1>
        {wedding.bride} & {wedding.groom}
      </h1>
      <p className="lead">{wedding.blessing}</p>
      <section>
        <h2>{wedding.ceremonyName}</h2>
        <p>{wedding.dateLabel}</p>
        <p>{wedding.muhurtham}</p>
        <p>{wedding.timezone.replaceAll("_", " ")}</p>
      </section>
      {wedding.events.map((event) => (
        <section key={event.id}>
          <h2>{event.name}</h2>
          <p>{event.date}</p>
          <p>{event.time}</p>
          <p>{event.location}</p>
        </section>
      ))}
      <section>
        <h2>{wedding.venue.name}</h2>
        <p>{wedding.venue.address}</p>
        {wedding.venue.previewNote ? <p>{wedding.venue.previewNote}</p> : null}
        {wedding.venue.mapUrl ? (
          <a href={wedding.venue.mapUrl} target="_blank" rel="noreferrer">
            Get directions
          </a>
        ) : null}
      </section>
      <section>
        <h2>
          {wedding.welcome}. {wedding.closing}
        </h2>
        {wedding.rsvp.href ? <a href={wedding.rsvp.href}>{wedding.rsvp.label}</a> : <p>{wedding.rsvp.label}</p>}
      </section>
    </main>
  );
}
