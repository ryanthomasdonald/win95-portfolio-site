import { useState, type ReactNode } from "react";
import { asset } from "../asset";

/*
 * Window contents ported from the original site (client/src/pages/*). The old site
 * was drawn at roughly 2x Win95 size (23px text, 35px title bars), so its sizes and
 * spacing are halved here; the text is unchanged.
 */

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

/** White document area with the original site's centred text. */
export const Doc = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className="window-body white">
    <div className={`doc ${className}`}>{children}</div>
  </div>
);

// ---------- My Music ----------

export function MyMusic() {
  return (
    <Doc>
      <p>
        No webpage about music is complete without a diatribe outlining the pros and cons of streaming services, but as
        a humble bassist, I'll spare you that soapbox for now.
      </p>
      <p>Regardless, click the link below!</p>
      <p>
        <A href="https://open.spotify.com/artist/4wzILxEdnni4pGRUyJIVAp?si=5aGMnCRYSQucJCb_GDLYrA&dl_branch=1">
          <img className="px2" src={asset("/img/spotify-logo.png")} width={60} height={60} alt="Spotify" />
        </A>
      </p>
    </Doc>
  );
}

// ---------- My Tech ----------

const TechHeader = ({ src, alt }: { src: string; alt: string }) => (
  <img className="smooth tech-header" src={asset(src)} height={32} alt={alt} />
);

export function MyTech() {
  return (
    <Doc>
      <p>
        Below, you'll find a list of the technologies/applications with which I have experience. A good number are from
        the bootcamp that I recently attended with others coming from years of bouncing between various creative fields.
      </p>
      <TechHeader src="/img/web-dev.png" alt="Web Development" />
      <p>
        HTML, CSS, Type/JavaScript, Node.js, Bootstrap, Python, Express, React, Redux, Chart.js, Sequelize, PostgresSQL,
        Git, VSCode, Passport, JSON Web Tokens
      </p>
      <TechHeader src="/img/content-creation.png" alt="Content Creation" />
      <p>
        Avid Pro Tools, Adobe Photoshop, Adobe Premiere, HandBrake (converts legacy video codecs for use in modern NLE
        environments)
      </p>
      <TechHeader src="/img/misc.png" alt="Miscellaneous" />
      <p>Microsoft Word, Microsoft Excel, Blender, PrusaSlicer</p>
    </Doc>
  );
}

// ---------- Let's Chat ----------

export function LetsChat() {
  const [resumeHover, setResumeHover] = useState(false);
  return (
    <Doc>
      <p>
        I'm excited to continue this new chapter in my life and if I've learned ANYTHING from my years as a professional
        musician, it's that having a healthy network is a must when searching for new opportunities.
      </p>
      <p>Connect with me via the links below!</p>
      <div className="contact-grid">
        <A href="https://github.com/ryanthomasdonald">
          <img className="px2" src={asset("/img/github-logo.png")} width={52} height={52} alt="GitHub" />
        </A>
        <A href="https://www.linkedin.com/in/ryan-donald-96351221a/">
          <img className="px2" src={asset("/img/li-logo.png")} width={52} height={52} alt="LinkedIn" />
        </A>
        <a href="mailto:ryanthomasdonald@gmail.com">
          <img className="px2" src={asset("/img/gmail-logo.png")} width={52} height={52} alt="Gmail" />
        </a>
        <A href={asset("/files/ryan-thomas-donald-resume-2023.pdf")}>
          <img
            className="px2 resume"
            src={asset(resumeHover ? "/img/resume-letters.png" : "/img/resume.png")}
            width={52}
            height={64}
            alt="Resume"
            onPointerEnter={() => setResumeHover(true)}
            onPointerLeave={() => setResumeHover(false)}
          />
        </A>
      </div>
    </Doc>
  );
}

// ---------- Web Work projects ----------

interface Project {
  banner: string;
  /** Banner width at 1x: 65% of the old window's width, halved */
  bannerWidth: number;
  /** Old drop shadow radius (halved): 4 for most banners, 1.5 for Whereback */
  shadow?: number;
  body: ReactNode[];
  links: { label: string; href: string }[];
}

function ProjectWindow({ banner, bannerWidth, shadow, body, links }: Project) {
  return (
    <Doc>
      <img
        className="smooth banner"
        src={asset(banner)}
        width={bannerWidth}
        style={shadow ? { filter: `drop-shadow(0 0 ${shadow}px #000)` } : undefined}
        alt=""
      />
      {body.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <p>
        {links.map((l, i) => (
          <span key={l.href}>
            {i > 0 && " | "}
            <A href={l.href}>{l.label}</A>
          </span>
        ))}
      </p>
    </Doc>
  );
}

export const IntroVerse = () => (
  <ProjectWindow
    banner="/img/introverse.png"
    bannerWidth={300}
    body={[
      'After four grueling months of learning full-stack web design from the ground up, our trusty "dream team" of four ended up building "The IntroVerse" as our capstone project.',
      "Our goal was to build a service which would help introverts navigate an increasingly extroverted world. The user starts by creating a simple account which includes a short quiz to determine their level of introversion. After the account is set up, the user is then directed to the bulk of the site.",
      "We combined six different APIs to create the main piece of functionality and it was quite a challenge to get them all talking to each other properly. We also had a bit longer than other classes to build this (due to a holiday break), so we opted to begin to teach ourselves TypeScript during said break. I'm glad we did, as that gave me the courage to use TypeScript as the basis for this portfolio site!",
      "Our bootcamp actually had us make a video walkthrough of our capstone projects for our final presentations, so the YouTube link below will give you an in-depth overview of everything that the site has to offer.",
    ]}
    links={[
      { label: "Video Walkthrough", href: "https://www.youtube.com/watch?v=iHgATn8byhI" },
      { label: "GitHub Source", href: "https://github.com/ryanthomasdonald/introverse-client" },
    ]}
  />
);

export const MarioKartChart = () => (
  <ProjectWindow
    banner="/img/header-final-2.png"
    bannerWidth={257}
    shadow={4}
    body={[
      '"Mario Kart Chart" was the final solo project in our bootcamp. Being based around React/Redux, this assignment was the ultimate test of our front-end skills and I\'m quite proud of what I ended up with in only one week\'s time.',
      "The problem that I wanted to solve was this: To the uninitiated, quickly assembling your racer in Mario Kart 8 Deluxe can be a daunting task, especially when playing online. This app functions as a reference for new players, featuring all 13 data points that Nintendo's actual game code uses to decide the ultimate performance of an assembly. Said data is then fed through Chart.js to provide far more resolution than the in-game bar charts.",
      <>
        All 118 items are accounted for and I built the API completely by hand. The data and item images were pulled
        from <A href="https://www.mariowiki.com/Mario_Kart_8_Deluxe_in-game_statistics">this wiki</A> and the site is
        rendered using a healthy mix of Chart.js, Bootstrap, custom CSS, and custom Photoshop assets. I also hid myself
        in the app as the "Mii" option in the driver dropdown menu. :)
      </>,
      "In the words of our fine, mustachioed friend, “Let’s go!”",
    ]}
    links={[
      { label: "Live Link", href: "https://mario-kart-chart.netlify.app/" },
      { label: "GitHub Source", href: "https://github.com/ryanthomasdonald/MK8-Racer-React-App" },
    ]}
  />
);

export const BirDB = () => (
  <ProjectWindow
    banner="/img/birDB.png"
    bannerWidth={257}
    shadow={4}
    body={[
      '"birDB" (a play on "bird database") is a light social media site based around birdwatching. The bulk of the site functions as a bird journal, allowing users to upload information about their sightings along with a photo. From there, the user can view sightings from other birdwatchers, comment on their posts, search for similar sightings, and converse with other users in a standalone chat window.',
      "We utilized and HEAVILY modified a template due to the time constraint, but other than that, the site was built entirely from scratch in one week by a team of four. My role was to design a simple logo and then tackle a major part of the functionality. I opted to take on the challenge of creating the page that passes all of the bird information to our database along with passing a photo to an external image hosting service. Said functionality then retrieves a secure image URL from the image API and displays it along with the post.",
    ]}
    links={[
      { label: "Live Link", href: "http://birdb.io/login" },
      { label: "GitHub Source", href: "https://github.com/ryanthomasdonald/birDB-1" },
    ]}
  />
);

export const Whereback = () => (
  <ProjectWindow
    banner="/img/background-neon.png"
    bannerWidth={254}
    shadow={1.5}
    body={[
      '"The Whereback Machine" is a site that takes in either today\'s date or a user-chosen date and displays a "this-day-in-time" page. Along with scraping Wikipedia for the event information, the site also utilizes Google Maps\' API to display the location of the event.',
      "I opted to focus mostly on the design elements of the site, as this project was front-end-only in addition to being our newly-formed group's first outing. I used HTML, CSS, and Photoshop to get the basic design scaffolding in place and then built the date input form along with the JavaScript needed to pass the user's chosen date to the bulk of the functionality. Being a one-size-fits-all dropdown menu, the JS functionality checks for dates that don't exist. (February 29th is included at no extra cost!)",
    ]}
    links={[
      { label: "Live Link", href: "https://thewherebackmachine.netlify.app/" },
      { label: "GitHub Source", href: "https://github.com/ryanthomasdonald/Front-End-Project" },
    ]}
  />
);

export const Blackjack95 = () => (
  <ProjectWindow
    banner="/img/blackjack95.png"
    bannerWidth={257}
    shadow={4}
    body={[
      'In keeping with my theme of being "endearingly retro", I took our class assignment to build a blackjack app and spruced it up with a custom background. The game features casino-accurate scoring (separate end-game functionality for the dealer and player), a hidden hole card, live hand tallying, and a wins counter.',
      "This project taught me how to incorporate my perpetually-fledgling graphic design skills into the coding skills we were beginning to develop, as everything that isn't being dynamically updated in the code is a static background image that I made from scratch in Photoshop. Getting the functionality to line up with the background was a nice test of my critical thinking skills as well as my patience.",
    ]}
    links={[
      { label: "Live Link", href: "https://blackjack-95.netlify.app/" },
      { label: "GitHub Source", href: "https://github.com/ryanthomasdonald/js-blackjack" },
    ]}
  />
);

export const LarryQuest = () => (
  <ProjectWindow
    banner="/img/larryquest.png"
    bannerWidth={257}
    shadow={4}
    body={[
      '"LarryQuest" was the final project in our Python module and was a test to see if we could build a text-based RPG using object oriented programming. I wanted to recreate the experience of playing the games of yesteryear, so I presented the project as if it were an actual game one would play on an old DOS machine.',
      "I wrote out a full backstory for the characters, made the exposition scroll programmatically, and ultimately just had a lot of fun coding my first game ever from scratch. I was particularly proud of the robot character who you can get back on your side by rewiring him after his battery drains to 0%.",
      'If you\'d like to see the game in action, simply run "larryquest.py" from the GitHub repo in your Terminal.',
    ]}
    links={[{ label: "GitHub Source", href: "https://github.com/ryanthomasdonald/dc-rpg-game" }]}
  />
);

// ---------- Readmes ----------

function Readme({ sections }: { sections: { heading: string; lines: string[] }[] }) {
  return (
    <Doc className="readme">
      {sections.map((s) => (
        <div key={s.heading}>
          <p>{s.heading}</p>
          <ul>
            {s.lines.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      ))}
    </Doc>
  );
}

const QUICK_START = [
  "1. Click the bottom-most button on the game's menu bar to fullscreen the app (if desired).",
  "2. Click the mouse pointer button and select the SECOND option. This enables mouse-focus and is required for the controls to work properly.",
  "3. Click the left caret (the little tab) to hide the menu bar.",
  "4. Click the main window one time and the app will capture your mouse.",
  "5. Press ESC at anytime to exit fullscreen and regain control of the mouse.",
  "6. Navigate through the game menu using the arrow keys and Enter.",
];

export const DoomReadme = () => (
  <Readme
    sections={[
      {
        heading: "CONTROLS:",
        lines: ["WASD - Movement", "E - Use/Open Door", "Mouse - Look/Fire (MB1)", "1-7 - Weapons", "TAB - Map"],
      },
      {
        heading: "QUICK START:",
        lines: [
          "1. Click the game once and it will capture your mouse.",
          "2. Press ESC at any time to regain control of the mouse (and for the game's menu).",
          "3. Press CMD+F for fullscreen; again, or ESC, to return.",
          "4. Navigate through the game menu using the arrow keys and Enter.",
          "5. Rip and tear...",
        ],
      },
    ]}
  />
);

export const QuakeReadme = () => (
  <Readme
    sections={[
      { heading: "CONTROLS:", lines: ["WASD - Movement", "SPACE - Jump", "Mouse - Look/Fire (MB1)"] },
      { heading: "QUICK START:", lines: [...QUICK_START, "7. Seek them Runes, boi!!!"] },
    ]}
  />
);

export const Todo = () => (
  <Readme
    sections={[
      {
        heading: "PRIORITY:",
        lines: [
          "1. FIGURE OUT A PLAN FOR MOBILE!!!",
          '2. Devise a solution for "bring to front when clicked" window functionality.',
        ],
      },
      {
        heading: "SECONDARY:",
        lines: [
          "1. See if there's ANY way to get JS-DOS to render with a 4:3 aspect ratio.",
          "2. Work on getting the Start menu functional (if only for looks).",
        ],
      },
    ]}
  />
);
