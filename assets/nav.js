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
       "blurb": "One 1,400-token request followed from vLLM's admission to its new chunk sitting in L2, with every hop linked to the chapter that explains it. Start here."
      },
      {
       "href": "lmcache/scheduler.html",
       "num": 2,
       "title": "The vLLM scheduler and LMCache",
       "blurb": "vLLM's scheduler asks LMCache a few fixed questions per step; a hit parks the request until the worker has copied its KV in."
      },
      {
       "href": "lmcache/prefetch.html",
       "num": 3,
       "title": "L2 prefetch: from lookup to locked L1",
       "blurb": "A lookup also starts a prefetch: L1 hits are locked, missing chunks are loaded from L2 into L1, and vLLM reads only once everything it was promised sits in host memory."
      },
      {
       "href": "lmcache/ipc.html",
       "num": 4,
       "title": "Isolated IPC",
       "blurb": "How the LMCache server copies vLLM's KV cache straight out of GPU memory, and what isolated IPC changes so the two containers share nothing but the GPU."
      },
      {
       "href": "lmcache/copy.html",
       "num": 5,
       "title": "The copy: GPU pages to L1 chunks",
       "blurb": "How the server gathers a request's scattered vLLM pages into one L1 object per chunk on store, and scatters it back on retrieve: layouts, address arithmetic, kernels, streams and staging."
      },
      {
       "href": "lmcache/l1.html",
       "num": 6,
       "title": "The L1 manager",
       "blurb": "How the server's own memory tier stages, admits, locks and evicts each chunk, and why every L2 adapter works through one L1."
      },
      {
       "href": "lmcache/l2-storage.html",
       "num": 7,
       "title": "KV cache in L2 storage",
       "blurb": "Every L2 backend stores one object per chunk per rank under one key; today every full chunk goes to every adapter, and nothing is fsynced."
      },
      {
       "href": "lmcache/patterns.html",
       "num": 8,
       "title": "Design patterns in LMCache MP",
       "blurb": "Each thing that varies sits behind one interface: to add a backend, a policy or a feature, you usually write one class and register it."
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
       "blurb": "One 1,100-token request followed from arrival to its new chunk in LMCache, with every hop linked to the chapter that explains it. Start here."
      },
      {
       "href": "lmcache/sglang-radix.html",
       "num": 10,
       "title": "SGLang's radix cache, for vLLM readers",
       "blurb": "Processes, the scheduler loop, a per-token slot table instead of block tables, and a tree that matches whole pages, splits where prompts part, and evicts unlocked leaves."
      },
      {
       "href": "lmcache/sglang-integration.html",
       "num": 11,
       "title": "LMCache inside SGLang",
       "blurb": "One radix-tree subclass answers five HiCache hooks: lookup from token 0, loads agreed by every rank and ordered on the forward stream, stores of whole chunks from locked tree pages."
      },
      {
       "href": "lmcache/sglang-choose.html",
       "num": 12,
       "title": "HiCache or LMCache",
       "blurb": "SGLang's own tiers and the LMCache path answer the same hooks: where they differ, what each refuses to run with, and the pattern any external cache can follow."
      }
     ]
    }
   ]
  }
 ]
};
