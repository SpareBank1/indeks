---
"@sb1/indeks-tokens": patch
---

Fontstørrelsene bruker ikke lenger `pow()`, som mangler i Chrome før 120 og Firefox før 118. Der falt hele typeskalaen tilbake til arvet størrelse. Faktorene er nå ferdig utregnet, og `--ii-font-base-size` kan fortsatt overstyres. De interne trinnene som ingen `--ix-font-size-*` brukte, er fjernet.
