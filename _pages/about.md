---
permalink: /
title: ""
excerpt: ""
author_profile: true
redirect_from:
  - /about/
  - /about.html
---

{% if site.google_scholar_stats_use_cdn %}
{% assign gsDataBaseUrl = "https://cdn.jsdelivr.net/gh/" | append: site.repository | append: "@" %}
{% else %}
{% assign gsDataBaseUrl = "https://raw.githubusercontent.com/" | append: site.repository | append: "/" %}
{% endif %}
{% assign url = gsDataBaseUrl | append: "google-scholar-stats/gs_data_shieldsio.json" %}

<span class='anchor' id='about-me'></span>

I'm **Boran Zhang**, a first-year M.S. student at the **University of Science and Technology of China (USTC)**, advised by [Prof. Jingrun Chen](https://faculty.ustc.edu.cn/chenjingrun/). I earned my bachelor's degree in Software Engineering from **Harbin Engineering University** and previously worked with Prof. Hao Zhao at **AIR, Tsinghua University**.

My current interests are **LLMs for 4D world modeling** and **LLMs for robotics**. My recent work spans video-to-4D reconstruction, simulation-ready scene representations, and multimodal perception. I am looking for research internships in these areas.

I enjoy research-driven engineering: building systems that connect perception, physical reasoning, and decision-making, then validating them on real benchmarks and downstream tasks.

# News

- *2026.11*: [UniGarment](#unigarment) was selected for an **oral presentation at ACM Multimedia 2026**.
- *2026.08*: We released [WorldMind](#worldmind), a world model for state-aware game NPCs.
- *2026*: [One Video, One World](#ovow-paper-title), which I co-first-authored, was accepted to **ECCV 2026**.
- *2025*: Our paper <span class="paper-title-inline">Delving into Mapping Uncertainty for Mapless Trajectory Prediction</span> was selected as an <span class="venue-chip venue-chip--iros">IROS 2025 Oral</span> presentation.

# Publications

{% include publications.html %}

# Internships

<ul class="internship-list">
  <li>
    <div class="internship-list__logo internship-list__logo--synthoid">
      <img src="{{ '/images/internships/synthoid.png' | relative_url }}" width="2904" height="183" alt="" loading="lazy">
    </div>
    <div>
      <strong>Synthoid.ai</strong>
      <p>Algorithm Intern · June–September 2026</p>
    </div>
  </li>
  <li>
    <div class="internship-list__logo">
      <img src="{{ '/images/internships/tencent.png' | relative_url }}" width="285" height="54" alt="" loading="lazy">
    </div>
    <div>
      <strong>Tencent</strong>
      <p>Algorithm Intern · March–June 2026</p>
      <ul>
        <li>Co-authored <a href="#worldmind">WorldMind</a>, a game world model for state-aware NPC behavior.</li>
      </ul>
    </div>
  </li>
  <li>
    <div class="internship-list__logo">
      <img src="{{ '/images/internships/air-tsinghua.png' | relative_url }}" width="463" height="66" alt="" loading="lazy">
    </div>
    <div>
      <strong>Institute for AI Industry Research (AIR), Tsinghua University</strong>
      <p>Algorithm Research Intern · July 2024–June 2025 · Beijing, China</p>
      <ul>
        <li><em>Delving into Mapping Uncertainty for Mapless Trajectory Prediction</em> (<span class="venue-chip venue-chip--iros">IROS 2025 Oral</span>, third author)</li>
        <li><em>Dexterous Hand Grasping Based on Monocular Point Cloud Completion</em> (first-author project)</li>
        <li><em>OpenLaneV3</em> · Temporal traffic-light-driven lane dataset design</li>
      </ul>
    </div>
  </li>
</ul>

---

# Education

- *2026.09 – Present*  
  **University of Science and Technology of China (USTC)**, M.S. (first year)  
  Hefei, Anhui, China

- *2022 – 2026*  
  **Harbin Engineering University**, B.Sc. in Software Engineering  
  Harbin, Heilongjiang, China  
  - Undergraduate GPA Ranking: **1/222** (Top 0.45%)  
  - Key Courses: Data Structures (96), Object-Oriented Programming (100), Linear Algebra (96), Mathematical Analysis (95)

---

# Personal

- Competitive volleyball player; champion of the **Changsha City Volleyball League** and invited to join the **Hunan Provincial Team**.
- Video highlight: [Bilibili](https://www.bilibili.com/video/BV1qa4y1n7zU)
