# Virtual Agent for Real Estate: the website

The website of **Virtual Agent for Real Estate**, a final year project at the Pakistan Institute of Engineering and Applied Sciences (PIEAS).

**Live:** https://cvl-real-estate-latest.vercel.app

**The whole project, explained:** https://ahsanalidev.vercel.app/work/virtual-agent

**The thesis:** [Virtual Agent for Real Estate (PDF, 64 pages)](https://ahsanalidev.vercel.app/papers/virtual-agent-for-real-estate-thesis.pdf)

![The first screen of the website](docs/hero.jpg)

## The project

A buyer picks one of three houses, walks through a 3D copy of it built in Unreal Engine 5, and asks a virtual agent questions out loud. The agent is a MetaHuman character. It answers in speech, from the facts of that house and from what the visitor is looking at when they ask.

The project has four parts. This repository holds the first.

| Part | What it does | Where it is |
|---|---|---|
| Website | Presents the project, its houses and its demo video, and opens the tour | This repository |
| Backend | Answers the visitor's questions about a house, and handles sign-in | A NestJS service in its own repository, private for now |
| Speech services | Turn the visitor's speech into text (Whisper) and the answer into speech (Piper) | Python, described in [the thesis](https://ahsanalidev.vercel.app/papers/virtual-agent-for-real-estate-thesis.pdf) |
| Unreal Engine project | The houses, the tour and the agent | Kept in Diversion, private |

## What the website shows

![The demo video on the page, showing the virtual agent](docs/video.jpg)

- **A first screen** that names the project and offers the demo.
- **A narrated demo video** of the tour: the menu, the zones of the housing colony, a walk through a house, and the agent.
- **The three houses** that can be visited, each with a picture and a short description.
- **Buttons that open the tour** on the computer that runs it. Everywhere else they lead to the video.

![One of the three houses on the page](docs/houses.jpg)

## Run it

You need Node.js 20.9 or later.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open http://localhost:3003.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site on port 3003 and reloads it when a file changes |
| `npm run build` | Builds the site for production |
| `npm start` | Serves the production build |
| `npm run lint` | Checks the code with ESLint |

## Settings

Every setting is optional. They go in `.env.local`.

| Setting | What it is | If you leave it out |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Address of the backend, used for sign-in | `http://localhost:3000` |
| `NEXT_PUBLIC_TOUR_URL` | Address opened by "Virtual Tour" and by "Take Demo" in the header | See below |
| `NEXT_PUBLIC_DEMO_URL` | Address opened by "Take Demo" on the first screen | See below |

### Where the tour buttons go

Unreal Engine renders the tour on one computer, so the tour has no public address. The buttons decide like this:

1. If the setting is present, they open that address.
2. If it is not, and the site is running on `localhost`, they open the tour on that same computer: `http://localhost:7805` for "Virtual Tour" and the header's "Take Demo", and `http://localhost:7806` for the first screen's "Take Demo".
3. Anywhere else, which includes the public site, they scroll to the demo video.

## How it is built

- Next.js 16 with the App Router, React 19 and TypeScript
- Tailwind CSS 4
- GSAP with ScrollTrigger for the scroll animations, and Lenis for smooth scrolling
- Framer Motion on the sign-in page
- three.js for the house model viewer
- Hosted on Vercel

## Where things are

```
app/
  page.tsx                          The whole landing page
  layout.tsx                        Fonts and the page title
  login/page.tsx                    Sign-in page (Google, through the backend)
  components/ThreeModelViewer.tsx   three.js viewer for the house models
components/ui/                      Button and background used by the sign-in page
contexts/AuthContext.tsx            Who is signed in
lib/auth.service.ts                 Calls to the backend's sign-in routes
public/                             Pictures, the house models and the demo video
docs/                               Pictures for this README
```

## Known limits

- The tour itself is not on the web. It needs the computer that runs Unreal Engine, so visitors to the public site get the video.
- Sign-in needs the backend, and the public site is not connected to one. The Sign In button is switched off on the home page, and `/login` is reachable only by its address.
- The page is laid out for desktop screens. It is not adapted to phones yet.
- The 3D model viewer is switched off in the page, and the houses appear as pictures.

## Credits

Virtual Agent for Real Estate is the joint work of **Hanana Asif** and **Muhammad Ahsan Ali**, supervised by **Dr. Naeem Akhter**, at the Department of Computer and Information Sciences, PIEAS (2026).

More of Ahsan's work is at https://ahsanalidev.vercel.app.
