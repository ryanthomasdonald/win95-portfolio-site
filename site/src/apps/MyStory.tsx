import { asset } from "../asset";
export function MyStory() {
  return (
    <div className="window-body white">
      <div className="doc">
        <img className="howdy" src={asset("/howdy-1x.png")} width={300} height={90} alt="Howdy" />
        <p>Thanks for taking a moment out of your busy day to travel back in time with me!</p>
        <p>
          <a href={asset("/original-site/index.html")} target="_blank" rel="noreferrer">
            The 1.0 version of this portfolio site
          </a> unwittingly started its life as a simple "About Me"
          page that I was asked to make during my bootcamp's prerequisite work. While the initial site had an
          indelible amount of what I'll call "charm", I felt like its codebase simply didn't illustrate just how much
          info I've crammed into my skull starting in September of 2021.
        </p>
        <p>
          Since I had already built a browser-within-a-browser for fun, I figured that the next logical step was to
          replicate a classic OS using the skills I've been accumulating. Feel free to poke around here (and in{" "}
          <a href="https://github.com/ryanthomasdonald/windows-95-portfolio" target="_blank" rel="noreferrer">
            my repo
          </a>
          ), as I'll continue to add functionality in the coming weeks/months/years. (And to answer the question you
          may have already asked yourself, yes, it runs "Doom"!)
        </p>
        <p>
          Again, thanks for stopping by and hopefully our paths will cross somewhere on down the dusty trail. Because
          after all, the wild blue yonder won't ride off into itself, pardner...
        </p>
      </div>
    </div>
  );
}
