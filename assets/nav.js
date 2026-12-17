/* Site map: the top-bar tabs, each guide's sidebar, prev/next links and the home page cards
   are all drawn from this list. Add a page here when you add it to a guide.
   href is relative to the site root. num is the chapter number shown in the sidebar (null for none). */
window.SITE_NAV = {
 "site": "aeon-x",
 "github": "https://github.com/aeon-x/aeon-x.github.io",
 "guides": [
  {
   "id": "lmcache",
   "title": "LMCache explained",
   "tab": "LMCache",
   "href": "lmcache/",
   "blurb": "How LMCache stores, moves and reloads the KV cache of vLLM and SGLang, read from the source and drawn step by step.",
   "parts": [
    {
     "title": "LMCache with vLLM",
     "pages": [
      {
       "href": "lmcache/journey.html",
       "num": 1,
       "title": "One request, every hop",
       "blurb": "Why LMCache keeps KV outside the GPU, what multiprocess mode and chunks are, then one 1,400-token request followed from vLLM's admission to its new chunk in L2, each hop linked to its chapter. Start here."
      },
      {
       "href": "lmcache/scheduler.html",
       "num": 2,
       "title": "How vLLM's scheduler works with LMCache",
       "blurb": "How vLLM's scheduler gets KV from LMCache without ever waiting: the lookup starts where the GPU prefix cache stops, a hit parks the request while the worker copies its KV in, and only full prompt chunks are stored."
      },
      {
       "href": "lmcache/prefetch.html",
       "num": 3,
       "title": "L2 prefetch: from lookup to locked L1",
       "blurb": "Why a lookup only reports a hit once every chunk sits locked in L1: how the PrefetchController locks L1 hits, picks one L2 source per chunk, loads within half of L1, and keeps the prefix's start from being evicted first."
      },
      {
       "href": "lmcache/ipc.html",
       "num": 4,
       "title": "Isolated IPC: how the server reaches vLLM's KV cache",
       "blurb": "How the LMCache server maps vLLM's KV cache and orders its copies with GPU events, why the default needs a shared /dev/shm, and how isolated IPC rebuilds both on driver memory handles so the containers share only the GPU."
      },
      {
       "href": "lmcache/copy.html",
       "num": 5,
       "title": "How a chunk is copied between GPU pages and L1",
       "blurb": "How the server gathers a request's scattered vLLM pages into one L1 object per chunk and scatters it back, worked through with one request: layouts, address arithmetic, the two copy paths, events and locks."
      },
      {
       "href": "lmcache/l1.html",
       "num": 6,
       "title": "How L1 stages, locks and evicts chunks",
       "blurb": "Follow R's chunks through the server's own memory: the two-phase write that hides half-copied KV, the read locks and TTLs that keep chunks alive, where chunks go with several L1s, and what one eviction pass deletes."
      },
      {
       "href": "lmcache/l2-storage.html",
       "num": 7,
       "title": "How LMCache keeps KV in L2 storage",
       "blurb": "How LMCache names, writes, bounds and protects KV in L2: one object per chunk and rank, write-through of every full chunk to every adapter, opt-in eviction, no fsync, and aesgcm."
      },
      {
       "href": "lmcache/patterns.html",
       "num": 8,
       "title": "Design patterns in LMCache MP",
       "blurb": "Why LMCache MP is shaped the way it is: plugins, adapters, strategies, a two-phase write and observers, each explained by the problem it solves on c4's path."
      }
     ]
    },
    {
     "title": "LMCache with SGLang",
     "pages": [
      {
       "href": "lmcache/sglang.html",
       "num": null,
       "title": "SGLang overview",
       "blurb": "What changes when the engine is SGLang: no connector, one radix-tree subclass, and the words used in chapters 9 to 12."
      },
      {
       "href": "lmcache/sglang-journey.html",
       "num": 9,
       "title": "One SGLang request, every hop",
       "blurb": "One 1,100-token request followed through SGLang with LMCache: which tier serves which tokens, how the KV reaches the GPU without the scheduler waiting, and what gets stored. Start here."
      },
      {
       "href": "lmcache/sglang-radix.html",
       "num": 10,
       "title": "How SGLang's radix cache works",
       "blurb": "How SGLang finds, shares, locks and evicts cached KV: a tree of token runs over a pool of per-token slots, worked through with one request."
      },
      {
       "href": "lmcache/sglang-integration.html",
       "num": 11,
       "title": "LMCache inside SGLang",
       "blurb": "How one radix-tree subclass and one client connect SGLang to the LMCache server through HiCache's hooks: lookup, load and store, kept in step across ranks."
      },
      {
       "href": "lmcache/sglang-choose.html",
       "num": 12,
       "title": "HiCache or LMCache",
       "blurb": "HiCache and LMCache answer the same tree hooks: what each keeps where, how one request fares under each, what LMCache refuses to run with, and the pattern any external cache can follow."
      }
     ]
    }
   ]
  }
 ]
};
