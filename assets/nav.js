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
       "blurb": "Why KV leaves the GPU, multiprocess mode and chunks, then one 1,400-token request through every hop. Start here."
      },
      {
       "href": "lmcache/scheduler.html",
       "num": 2,
       "title": "How vLLM's scheduler works with LMCache",
       "blurb": "How vLLM asks LMCache without waiting: lookup past APC, parked hits, full-chunk stores."
      },
      {
       "href": "lmcache/ipc.html",
       "num": 3,
       "title": "CUDA IPC: how the server reaches vLLM's KV cache",
       "blurb": "How the server maps vLLM's KV and orders copies with GPU events, with and without /dev/shm."
      },
      {
       "href": "lmcache/copy.html",
       "num": 4,
       "title": "How a chunk is copied between GPU pages and L1",
       "blurb": "How scattered vLLM pages become one L1 object per chunk, and back: layouts, addresses, copy paths."
      },
      {
       "href": "lmcache/prefetch.html",
       "num": 5,
       "title": "L2 prefetch: from lookup to locked L1",
       "blurb": "Why a hit is reported only once every chunk is locked in L1, and how L2 loads get there."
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
       "blurb": "What changes when the engine is SGLang: no connector, one radix-tree subclass, and the words used in chapters 6 to 8."
      },
      {
       "href": "lmcache/sglang-journey.html",
       "num": 6,
       "title": "One SGLang request, every hop",
       "blurb": "One 1,100-token request through SGLang with LMCache: which tier serves what, and what is stored. Start here."
      },
      {
       "href": "lmcache/sglang-radix.html",
       "num": 7,
       "title": "How SGLang's radix cache works",
       "blurb": "How SGLang finds, shares, locks and evicts cached KV in a tree of per-token slots."
      },
      {
       "href": "lmcache/sglang-integration.html",
       "num": 8,
       "title": "LMCache inside SGLang",
       "blurb": "How one tree subclass connects SGLang to LMCache: lookup, load and store, agreed across ranks."
      }
     ]
    },
    {
     "title": "Storage backends",
     "pages": [
      {
       "href": "lmcache/l1.html",
       "num": 9,
       "title": "How L1 stages, locks and evicts chunks",
       "blurb": "Two-phase writes, read locks, TTLs, placement and eviction in the server's own memory."
      },
      {
       "href": "lmcache/l2-storage.html",
       "num": 10,
       "title": "How LMCache keeps KV in L2 storage",
       "blurb": "How chunks are named, written through, evicted and protected in L2."
      },
      {
       "href": "lmcache/gds.html",
       "num": 11,
       "title": "How the GDS L1 keeps KV on NVMe",
       "blurb": "An L1 on an NVMe file: cuFile reads chunks into GPU slots on four streams, off the request handler."
      }
     ]
    },
    {
     "title": "Code, design and interfaces",
     "pages": [
      {
       "href": "lmcache/patterns.html",
       "num": 12,
       "title": "Design patterns in LMCache MP",
       "blurb": "Plugins, adapters, strategies, two-phase writes and observers: the problem each solves."
      },
      {
       "href": "lmcache/apis.html",
       "num": 13,
       "title": "LMCache server APIs",
       "blurb": "Every gRPC and HTTP call the server answers: lookup, store, retrieve, register, heartbeat, management and the optional services."
      }
     ]
    },
    {
     "title": "LMCache compared",
     "pages": [
      {
       "href": "lmcache/sglang-choose.html",
       "num": 14,
       "title": "LMCache vs SGLang HiCache",
       "blurb": "HiCache or LMCache: what each keeps where, what LMCache refuses, and how to plug in another cache."
      },
      {
       "href": "lmcache/vs-mooncake.html",
       "num": 15,
       "title": "LMCache vs Mooncake",
       "blurb": "A token-aware cache server beside the engine against a keyed memory pool across nodes, and Mooncake as LMCache's L2."
      }
     ]
    }
   ]
  }
 ]
};
