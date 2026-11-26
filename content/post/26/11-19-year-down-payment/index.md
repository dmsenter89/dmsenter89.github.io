---
title: Checking the Math on the 19-Year Down Payment Claim
date: 2026-11-26
author: Michael Senter
description: >-
  Various social media posts claim a young worker needs 19 years to save a down
  payment. Fix the income, the price, and the savings math, and it's down to a
  few years.
summary: >-
  Various social media posts claim a young worker needs 19 years to save a down
  payment. Fix the income, the price, and the savings math, and it's down to a
  few years.
tags:
  - housing
  - mortgage
  - simulation
  - census
  - opinion
  - r
  - ggplot2
  - economics
  - misinformation
math: false
format:
  hugo-md:
    fig-format: png
    fig-dpi: 200
    fig-width: 7
    fig-height: 4.2
execute:
  echo: false
  warning: false
  message: false
knitr:
  opts_chunk:
    fig.path: ''
---


<script type="module" src="ojs/quarto-ojs/quarto-ojs-runtime.js"></script>
<link  href="ojs/quarto-ojs/quarto-ojs.css" rel="stylesheet" />

Housing prices are a big concern to most people, particularly in the post-COVID era. Mortgage rates spent most of the 2010s between 3.5% and 5%, then [hit a record low of 2.65% in January 2021](https://consumerfinance.gov/data-research/research-reports/data-spotlight-the-impact-of-changing-mortgage-interest-rates). Since 2022 they have climbed sharply, [peaking at 7.79% in October 2023 and mostly staying between 6% and 7% since](https://www.fox19.com/bankrate-article/2026/07/23/mortgage-rate-history-1972-2026/). For years now I've been seeing articles and various takes claiming that it is becoming increasingly unaffordable for young professionals to purchase a home, unlike decades ago. Recently, someone shared a specific video with me along these lines and I felt I should do the StatsGuy thing and look at it directly.

So before we begin, here are the specific claims being made in the short: assuming a home price of \$430,000 on a \$45,000 starting salary requires an \$86,000 down payment, and it will then take 19 years of saving for the young professional to purchase their first home. As evidence of this calculation, the video states that [the median first-time buyer in 1992 was 28](https://www.resiclubanalytics.com/p/nar-says-the-median-first-time-homebuyer-hit-40-methodology-check), while [today they're 40](https://www.nar.realtor/newsroom/first-time-home-buyer-share-inches-up-to-22-median-age-remains-at-record-high-of-40). Note that the video cited no sources, so I looked these up myself. So far for the video. While I'm using this video as my hook into this post, it's not making a unique claim. I've seen it repeated in several different places, with mild variations: [19 years to save a down payment in South Florida](https://www.pressreader.com/usa/sun-sentinel-palm-beach-edition/20190612/281496457792671), [19 years in Chicago and 43 in Los Angeles](https://www.cnbc.com/2019/06/17/how-long-it-would-take-to-save-to-buy-a-home-in-10-major-us-cities.html), [22 years of full-time work for a young Ontarian](https://toronto.ctvnews.ca/ontario-millennials-need-to-save-for-over-20-years-for-down-payment-on-a-home-report-1.6179803), and most recently [over 20 years in eight U.S. metros](https://finance.yahoo.com/news/8-us-locations-where-saving-151705749.html).

## Who buys, and on what income?

Let's start with the most obvious problem: given a \$45,000 salary you will not be able to obtain a mortgage for a \$430,000 home. The rule of thumb for home shoppers is to target approximately 2-3x annual income as the upper limit of what they can afford. That's due to the debt-to-income requirements of lenders. [A conventional loan is typically held to 28% of income on housing servicing, and an FHA mortgage raises that to 31%](https://www.foxbusiness.com/markets/the-28-36-rule-how-it-affects-your-mortgage-approval). Housing servicing includes your mortgage cost, escrow requirements for property taxes and homeowners insurance (plus any HOA dues), as well as mortgage insurance where required. These are guidelines rather than hard caps, so automated underwriting can approve borrowers somewhat above them. These values are a maximum assuming no other debts. In addition to this price requirement, a lender will also have [overall debt-to-income limits, typically somewhere in the 36-50% range](https://www.mortgagedaily.com/mortgages/types/fha-loan/28-36-rule-why-lenders-approve-dti-well-above-it/). So our \$45,000 a year worker can't afford a mortgage on a \$430,000 property in the first place. Even under the loosest rules, a 50% DTI with no other debt, \$45,000 allows about \$1,875 a month for housing. Principal and interest alone on \$415,000 (3.5% down on \$430,000) at [the current 7.21% average rate](https://fred.stlouisfed.org/series/MORTGAGE30US) (as of November 25, 2026) is about \$2,820. They will need to purchase a simpler home.

Ok, so at first that might sound even more demotivating -- even if I save 19 years, I can't buy a home! Bravely onward to the second issue: who is actually buying homes? Is it really a single worker making \$45,000 annually? In truth, homes are bought by households, and most buyers buy as couples: [61% of all buyers in NAR's 2025 survey were married couples, and about 6 in 10 first-time buyers bought with a partner](https://nar.realtor/infographics/a-snapshot-of-todays-home-buyers). So what did our typical young professional's household make? In 2025, [the median household headed by someone aged 25 to 34 earned \$94,880](https://www.census.gov/data/tables/time-series/demo/income-poverty/historical-income-households.html). NAR's survey of actual first-time buyers puts [their median household income at \$94,400](https://www.builderonline.com/?p=169891). Two different sources, nearly the same answer, and more than double the video's \$45,000.

Given the above values, we see that we should be looking for homes in the \$115,000-\$290,000 range, depending on the specific income. Here's a simple calculator to help you get a feel for these values. Move the sliders to your own situation.

<script type="application/json" id="calc-defaults">{"rate": 7.21, "income": 94880, "tax": 0.91, "ins": 2405, "mi": 0.55, "starter": 192514, "median_sale": 431078}</script>
<div class="cell">
<div class="cell-output cell-output-display">

<div id="ojs-cell-1-1"></div>

</div>
<div class="cell-output cell-output-display">

<div id="ojs-cell-1-2"></div>

</div>
<div class="cell-output cell-output-display">

<div id="ojs-cell-1-3"></div>

</div>
<div class="cell-output cell-output-display">

<div id="ojs-cell-1-4"></div>

</div>
<div class="cell-output cell-output-display">

<div id="ojs-cell-1-5"></div>

</div>
<div class="cell-output cell-output-display">

<div id="ojs-cell-1-6"></div>

</div>
<div class="cell-output cell-output-display">

<div id="ojs-cell-1-7"></div>

</div>
</div>
<div class="cell">
<div class="cell-output cell-output-display">

<div id="ojs-cell-2-1"></div>

</div>
<div class="cell-output cell-output-display">

<div id="ojs-cell-2-2"></div>

</div>
<div class="cell-output cell-output-display">

<div id="ojs-cell-2-3"></div>

</div>
</div>

## Is the sales price what the video claims?

At this stage our median household income is about \$95,000 and that can afford up to about \$275,000-\$290,000 in house. But according to the video's narrative, the median house costs over \$400,000 ([Redfin's median sale price was \$431,078 in March 2025](https://www.businessinsider.nl/5-years-ago-only-85-us-cities-had-starter-homes-that-cost-at-least-1-million-now-there-are-233)), so it's totally unaffordable! Isn't the problem worse now?

No. The \$400,000 is a median purchase price of all homes. That's the wrong sampling population! It lumps first-time and repeat buyers together, and looks at all housing stock. Repeat buyers are older and can utilize existing home equity and higher incomes to qualify for and buy more expensive homes. What we actually are interested in is the housing market for first-time home buyers, that is, the "starter home" market. This should make sense intuitively. If you want to know how affordable cars are for young adults, we look at say used Honda Civics, not new BMWs. The same principle applies to homes. Based on Zillow data, the "starter home" market is roughly the bottom third of the housing market. At a median price of less than \$200,000 ([\$192,514 nationally in March 2025](https://zillow.mediaroom.com/2025-04-24-In-233-U-S-cities,-even-a-starter-home-costs-1-million)) that is eminently affordable for young professionals.

## How much do you need to save, and how long does it take?

So far so good. We have corrected our income and home prices to be more accurate now. Given those new values, how long do we have to save? The video I was sent, and many articles, assume a 20% down payment. They also simply divide the amount needed by the amount saved. Both are flawed and don't reflect real world practices.

First, saving the same fixed amount with no interest involved isn't typically how people save. Sure, we can pitch an ETF, but there's a risk of loss involved there that you might not accept for the short term of finding a home. But even with more moderate savings, some interest is involved. Further, the amount of money you have available to save may not be fixed. Young workers experience healthy annual wage growth, with [BLS longitudinal data showing inflation-adjusted hourly pay growing about 6.5% a year from ages 22 to 25 and about 4% a year from 26 to 30](https://www.bls.gov/news.release/history/nlsoy_08252006.txt), so it's reasonable to increase your savings annually as your disposable income grows. Here are some simulations of wage growth and savings showing how many years you need to actually save, keeping the video's 20% down payment assumption.

<img src="fig-still-saving-1.png" id="fig-still-saving"
alt="Figure 1: Share of 5,000 simulated savers who haven’t yet reached the down payment. Each saves 10% of income; raises average 6.5% a year; home prices grow 4% a year; a savings account earns 4%, an index fund 7% with 15% volatility." />

That's already much better. One thing in the videos defense is that raises and interest alone don't drastically change the values, but it is a completeness issue. With rising home prices, a \$45,000 earner chasing 20% of a \$430,000 house still needs about 16.2 years. The big change comes from using the right income and the right house. But here's the final good news, which makes buying a home even more affordable: you don't actually need 20% down. That's the cutoff of when lenders typically require mortgage insurance on conventional loans (FHA loans carry it regardless). Minimal down payments can be as low as 0% for eligible buyers (VA and USDA loans), but typically will be in the 3-10% range, with [the median first-time buyer putting down 9%](https://www.nar.realtor/newsroom/first-time-home-buyer-share-inches-up-to-22-median-age-remains-at-record-high-of-40). That also drastically reduces the time to purchase for a young professional.

Given all these corrections, we're down to a median of about 1.9 years of required savings, as opposed to 19.

## Where it really is harder

That's not to say that it's the easiest time in American history to buy a house. There is a genuine increase in down payment cost: [in 1981 a 20% down payment represented about 10.5 months of median household income, compared to 13.8 months these days](https://griffinfunding.com/blog/mortgage/1981-mortgage-rates-vs-today/). Mortgage principal and interest represent about 38% of income, compared to only 23% in 2020 when mortgage rates were at historic lows. Griffin Funding had [a nice chart of household spending on mortgage costs over the years](https://griffinfunding.com/blog/mortgage/1981-mortgage-rates-vs-today/) that is well worth a look.

The other thing to keep in mind is that prices vary considerably by geography. A home buyer in San Antonio for example [requires a mere 1.3 years of saving compared to San Francisco with 36.5 years](https://www.axios.com/local/san-antonio/2026/06/30/san-antonio-real-estate-down-payment-amount). Why certain housing markets are so hard to afford is an interesting story of its own. For one approach to this problem, check out Bryan Caplan's [*Build, Baby, Build*](https://www.cato.org/books/build-baby-build).

What about first-time buyers being 40? That number is not made up: it's NAR's survey median. But it comes from a mail survey with roughly a 3.5% response rate, and data from actual mortgages tell a very different story. [The Mortgage Bankers Association, using the federal National Mortgage Database, puts the median first-time buyer at 32 in 2025, and the analytics firm Cotality has it essentially flat at 32 since 2014](https://www.scotsmanguide.com/news/mba-nar-spar-over-typical-first-time-homebuyer-age/). First purchases have drifted later, from the late 20s a few decades ago to the early 30s, but that's a modest shift, not a jump to middle age. Interestingly, the drift at first glance seems to match drifts towards later family formation.

## Expectations vs. reality

So where does the feeling that homeownership is out of reach, or that the "American dream is dying," come from? Part of it is real costs, as above. But in my estimation, a lot of it is due to a mismatch between expectations and what is typical in society. For example, [college students expect to earn about \$80,000 a year after graduation when the actual average starting salary is about \$56,000](https://www.staffingindustry.com/news/global-daily-news/us-college-students-overestimate-starting-salaries). The video that sparked this post makes the same mistake with housing: it compares an entry-level salary to the median sale price, a number driven by older buyers trading up with equity, instead of to the starter home a young household actually buys.

Run the numbers on the typical case and the picture changes: a young household earning around \$95,000, a starter home around \$190,000, a down payment of 3.5-10%, savings that grow with raises and earn some interest. That's years, not decades. If I were talking to a 22-year-old, I'd tell them not to despair. Nostalgia is real. But so is the increase in quality of life and steady human progress. Don't let social media deceive you or paint a picture darker than reality.

<script type="ojs-module-contents">
eyJjb250ZW50cyI6W3sibWV0aG9kTmFtZSI6ImludGVycHJldCIsImNlbGxOYW1lIjoib2pzLWNlbGwtMSIsImlubGluZSI6ZmFsc2UsInNvdXJjZSI6ImRlZmF1bHRzID0gSlNPTi5wYXJzZShkb2N1bWVudC5nZXRFbGVtZW50QnlJZChcImNhbGMtZGVmYXVsdHNcIikudGV4dENvbnRlbnQpXG52aWV3b2YgaW5jb21lID0gSW5wdXRzLnJhbmdlKFsyMDAwMCwgMjUwMDAwXSwge3ZhbHVlOiBkZWZhdWx0cy5pbmNvbWUsIHN0ZXA6IDEwMDAsIGxhYmVsOiBcIkluY29tZSwgJC95clwifSlcbnZpZXdvZiByYXRlUGN0ID0gSW5wdXRzLnJhbmdlKFszLCAxMF0sIHt2YWx1ZTogZGVmYXVsdHMucmF0ZSwgc3RlcDogMC4wMSwgbGFiZWw6IFwiUmF0ZSwgJVwifSlcbnZpZXdvZiBkb3duUGN0ID0gSW5wdXRzLnJhbmdlKFswLCAyMF0sIHt2YWx1ZTogMTAsIHN0ZXA6IDAuNSwgbGFiZWw6IFwiRG93biwgJVwifSlcbnZpZXdvZiB0YXhQY3QgPSBJbnB1dHMucmFuZ2UoWzAuMiwgMi41XSwge3ZhbHVlOiBkZWZhdWx0cy50YXgsIHN0ZXA6IDAuMDEsIGxhYmVsOiBcIlByb3AuIHRheCwgJS95clwifSlcbnZpZXdvZiBpbnMgPSBJbnB1dHMucmFuZ2UoWzUwMCwgNjAwMF0sIHt2YWx1ZTogZGVmYXVsdHMuaW5zLCBzdGVwOiA1LCBsYWJlbDogXCJJbnN1cmFuY2UsICQveXJcIn0pXG52aWV3b2YgcmF0aW8gPSBJbnB1dHMucmFkaW8obmV3IE1hcChbW1wiMjglIChjb252ZW50aW9uYWwpXCIsIDAuMjhdLCBbXCIzMSUgKEZIQSlcIiwgMC4zMV1dKSwge3ZhbHVlOiAwLjI4LCBsYWJlbDogXCJQYXltZW50IGxpbWl0XCJ9KVxuIn0seyJtZXRob2ROYW1lIjoiaW50ZXJwcmV0IiwiY2VsbE5hbWUiOiJvanMtY2VsbC0yIiwiaW5saW5lIjpmYWxzZSwic291cmNlIjoiY2FsYyA9IHtcbiAgY29uc3QgciA9IHJhdGVQY3QgLyAxMDAgLyAxMiwgbiA9IDM2MDtcbiAgY29uc3QgZmFjdG9yID0gciAvICgxIC0gTWF0aC5wb3coMSArIHIsIC1uKSk7XG4gIGNvbnN0IGQgPSBkb3duUGN0IC8gMTAwO1xuICBjb25zdCBidWRnZXQgPSBpbmNvbWUgLyAxMiAqIHJhdGlvIC0gaW5zIC8gMTI7XG4gIGNvbnN0IHBlckRvbGxhciA9ICgxIC0gZCkgKiBmYWN0b3IgKyB0YXhQY3QgLyAxMDAgLyAxMiArIChkIDwgMC4yID8gKDEgLSBkKSAqIGRlZmF1bHRzLm1pIC8gMTAwIC8gMTIgOiAwKTtcbiAgY29uc3QgcHJpY2UgPSBNYXRoLm1heCgwLCBidWRnZXQgLyBwZXJEb2xsYXIpO1xuICByZXR1cm4ge3ByaWNlLCBkb3duOiBwcmljZSAqIGQsIHBheW1lbnQ6IGluY29tZSAvIDEyICogcmF0aW99O1xufVxuZm10ID0geCA9PiBcIiRcIiArIE1hdGgucm91bmQoeCAvIDEwMDApLnRvTG9jYWxlU3RyaW5nKFwiZW4tVVNcIikgKyBcIktcIlxubWRgKipNYXhpbXVtIHByaWNlOiAke2ZtdChjYWxjLnByaWNlKX0qKiAoYWJvdXQgJHsoY2FsYy5wcmljZSAvIGluY29tZSkudG9GaXhlZCgxKX14IGluY29tZSksIHdpdGggJHtmbXQoY2FsYy5kb3duKX0gZG93biBhbmQgYSBtb250aGx5IGhvdXNpbmcgcGF5bWVudCBvZiBhYm91dCAkJHtNYXRoLnJvdW5kKGNhbGMucGF5bWVudCkudG9Mb2NhbGVTdHJpbmcoXCJlbi1VU1wiKX0uIEZvciBjb21wYXJpc29uLCB0aGUgdHlwaWNhbCBzdGFydGVyIGhvbWUgaXMgJHtmbXQoZGVmYXVsdHMuc3RhcnRlcil9IGFuZCB0aGUgbWVkaWFuIHNhbGUgcHJpY2UgaXMgJHtmbXQoZGVmYXVsdHMubWVkaWFuX3NhbGUpfS5gXG4ifSx7Im1ldGhvZE5hbWUiOiJpbnRlcnByZXRRdWlldCIsInNvdXJjZSI6InNoaW55SW5wdXQoJ2luY29tZScpIn0seyJtZXRob2ROYW1lIjoiaW50ZXJwcmV0UXVpZXQiLCJzb3VyY2UiOiJzaGlueUlucHV0KCdyYXRlUGN0JykifSx7Im1ldGhvZE5hbWUiOiJpbnRlcnByZXRRdWlldCIsInNvdXJjZSI6InNoaW55SW5wdXQoJ2Rvd25QY3QnKSJ9LHsibWV0aG9kTmFtZSI6ImludGVycHJldFF1aWV0Iiwic291cmNlIjoic2hpbnlJbnB1dCgndGF4UGN0JykifSx7Im1ldGhvZE5hbWUiOiJpbnRlcnByZXRRdWlldCIsInNvdXJjZSI6InNoaW55SW5wdXQoJ2lucycpIn0seyJtZXRob2ROYW1lIjoiaW50ZXJwcmV0UXVpZXQiLCJzb3VyY2UiOiJzaGlueUlucHV0KCdyYXRpbycpIn1dfQ==
</script>
<script type="module">
if (window.location.protocol === "file:") { alert("The OJS runtime does not work with file:// URLs. Please use a web server to view this document."); }
window._ojs.paths.runtimeToDoc = "../..";
window._ojs.paths.runtimeToRoot = "../../../../../../..";
window._ojs.paths.docToRoot = "../../../..";
window._ojs.selfContained = false;
window._ojs.runtime.interpretFromScriptTags();
</script>
