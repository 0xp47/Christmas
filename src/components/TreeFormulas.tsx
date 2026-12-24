import React from 'react';
import { Ch, RightArrow, TreeChannelContext, Txt, type TreeChannelMode } from './MathParts';

/**
 * All 14 tiers of classic programming & computer science expressions + the
 * 3 foundational trunk statements, arranged in the exact 1080x1440 Christmas
 * tree silhouette with balanced R / G / Y / W neon light channel assignments.
 */
export const TreeFormulas: React.FC<{ channel?: TreeChannelMode }> = React.memo(
  ({ channel = 'base' }) => {
    return (
      <TreeChannelContext.Provider value={channel}>
        <g id={channel === 'base' ? 'tree-formulas-group' : `tree-formulas-${channel}`}>
      {/* ==================== ROW 1 (APEX) ==================== */}
      {/* fn main()  (fn=R, main=G, ()=W) */}
      <g transform="translate(479, 253)">
        <Txt x={0} y={0} size={27} c="R">fn</Txt>
        <Txt x={34} y={0} size={27} c="G">main</Txt>
        <Txt x={93} y={0} size={27} c="W">()</Txt>
      </g>

      {/* ==================== ROW 2 ==================== */}
      {/* x = 0  (x=Y, =W, 0=G) */}
      <g transform="translate(446, 297)">
        <Txt x={0} y={0} size={26} c="Y">x</Txt>
        <Txt x={22} y={-1} size={24} c="W">=</Txt>
        <Txt x={45} y={0} size={26} c="G">0</Txt>
      </g>
      {/* i += 1  (i=W, += 1=R) */}
      <g transform="translate(546, 289)">
        <Txt x={0} y={0} size={26} c="W">i</Txt>
        <Txt x={16} y={0} size={26} c="R">+= 1</Txt>
      </g>

      {/* ==================== ROW 3 ==================== */}
      {/* if (x > 0)  (if (=W, x > 0=G, )=W) */}
      <g transform="translate(428, 331)">
        <Txt x={0} y={0} size={25} c="W">if (</Txt>
        <Txt x={39} y={0} size={25} c="G">x &gt; 0</Txt>
        <Txt x={105} y={0} size={25} c="W">)</Txt>
      </g>
      {/* O(1)  (O=Y, (=W, 1=R, )=W) */}
      <g transform="translate(574, 329)">
        <Txt x={0} y={0} size={26} c="Y">O</Txt>
        <Txt x={20} y={0} size={26} c="W">(</Txt>
        <Txt x={31} y={0} size={26} c="R">1</Txt>
        <Txt x={45} y={0} size={26} c="W">)</Txt>
      </g>

      {/* ==================== ROW 4 ==================== */}
      {/* x != null  (x=R, != null=W) */}
      <g transform="translate(404, 369)">
        <Txt x={0} y={0} size={26} c="R">x</Txt>
        <Txt x={22} y={0} size={26} c="W">!= null</Txt>
      </g>
      {/* return 0;  (return=G, 0;=W) */}
      <g transform="translate(560, 389)">
        <Txt x={0} y={0} size={26} c="G">return</Txt>
        <Txt x={88} y={0} size={26} c="W">0;</Txt>
      </g>

      {/* ==================== ROW 5 ==================== */}
      {/* O(log n)  (O(=W, log n=G, )=W) */}
      <g transform="translate(380, 424)">
        <Txt x={0} y={0} size={26} c="W">O(</Txt>
        <Txt x={30} y={0} size={26} c="G">log n</Txt>
        <Txt x={98} y={0} size={26} c="W">)</Txt>
      </g>
      {/* x => x * 2  (x=G, =>=W, x * 2=Y) */}
      <g transform="translate(544, 445)">
        <Txt x={0} y={0} size={26} c="G">x</Txt>
        <Txt x={22} y={-1} size={25} c="W">=&gt;</Txt>
        <Txt x={60} y={0} size={26} c="Y">x * 2</Txt>
      </g>

      {/* ==================== ROW 6 ==================== */}
      {/* for (i=0; i<n; i++)  (for=G, (i=0;=W, i<n; i++=Y, )=W) */}
      <g transform="translate(338, 502)">
        <Txt x={0} y={0} size={25} c="G">for</Txt>
        <Txt x={42} y={0} size={25} c="W">(i=0;</Txt>
        <Txt x={110} y={0} size={25} c="Y">i&lt;n; i++</Txt>
        <Txt x={208} y={0} size={25} c="W">)</Txt>
      </g>
      {/* O(n log n)  (O=R, (n log n)=W) */}
      <g transform="translate(580, 499)">
        <Txt x={0} y={0} size={27} c="R">O</Txt>
        <Txt x={21} y={0} size={27} c="W">(n log n)</Txt>
      </g>

      {/* ==================== ROW 7 ==================== */}
      {/* swap(a, b)  (swap(=W, a, b=G, )=W) */}
      <g transform="translate(314, 574)">
        <Txt x={0} y={0} size={27} c="W">swap(</Txt>
        <Txt x={76} y={0} size={27} c="G">a, b</Txt>
        <Txt x={125} y={0} size={27} c="W">)</Txt>
      </g>
      {/* n & 1 == 0  (n=G, & 1 == 0=W) */}
      <g transform="translate(464, 574)">
        <Txt x={0} y={0} size={26} c="G">n</Txt>
        <Txt x={22} y={0} size={26} c="W">&amp; 1 == 0</Txt>
      </g>
      {/* try { } catch  (try=Y, { }=W, catch=R) */}
      <g transform="translate(610, 581)">
        <Txt x={0} y={0} size={26} c="Y">try</Txt>
        <Txt x={46} y={0} size={26} c="W">{'{ }'}</Txt>
        <Txt x={90} y={0} size={26} c="R">catch</Txt>
      </g>

      {/* ==================== ROW 8 ==================== */}
      {/* hash(k) % m  (hash=Y, (k)=W, % m=G) */}
      <g transform="translate(268, 650)">
        <Txt x={0} y={0} size={26} c="Y">hash</Txt>
        <Txt x={61} y={0} size={26} c="W">(k)</Txt>
        <Txt x={101} y={0} size={26} c="G">% m</Txt>
      </g>
      {/* O(n²)  (O(=W, n²=R, )=W) */}
      <g transform="translate(436, 646)">
        <Txt x={0} y={0} size={27} c="W">O(</Txt>
        <Ch c="R">
          <Txt x={30} y={0} size={27}>n</Txt>
          <Txt x={47} y={-12} size={18}>2</Txt>
        </Ch>
        <Txt x={58} y={0} size={27} c="W">)</Txt>
      </g>
      {/* async/await  (async=R, /await=W) */}
      <g transform="translate(522, 645)">
        <Txt x={0} y={0} size={26} c="R">async</Txt>
        <Txt x={75} y={0} size={26} c="W">/await</Txt>
      </g>
      {/* int *p = &x;  (all W) */}
      <g transform="translate(692, 657)">
        <Txt x={0} y={0} size={26} c="W">int *p = &amp;x;</Txt>
      </g>

      {/* ==================== ROW 9 ==================== */}
      {/* c ? a : b  (c ?=W, a=R, :=W, b=Y) */}
      <g transform="translate(248, 716)">
        <Txt x={0} y={0} size={27} c="W">c ?</Txt>
        <Txt x={46} y={0} size={27} c="R">a</Txt>
        <Txt x={70} y={0} size={27} c="W">:</Txt>
        <Txt x={86} y={0} size={27} c="Y">b</Txt>
      </g>
      {/* mid = (l+r)>>1  (mid ==W, (l+r)=G, >>1=W) */}
      <g transform="translate(384, 716)">
        <Txt x={0} y={0} size={26} c="W">mid =</Txt>
        <Txt x={74} y={0} size={26} c="G">(l+r)</Txt>
        <Txt x={137} y={0} size={26} c="W">&gt;&gt;1</Txt>
      </g>
      {/* HTTP 200  (HTTP=W, 200=R) */}
      <g transform="translate(596, 717)">
        <Txt x={0} y={0} size={26} c="W">HTTP</Txt>
        <Txt x={74} y={0} size={26} c="R">200</Txt>
      </g>
      {/* O(2ⁿ)  (O(=W, 2ⁿ=G, )=W) */}
      <g transform="translate(744, 728)">
        <Txt x={0} y={0} size={27} c="W">O(</Txt>
        <Ch c="G">
          <Txt x={30} y={0} size={27}>2</Txt>
          <Txt x={47} y={-12} size={18}>n</Txt>
        </Ch>
        <Txt x={60} y={0} size={27} c="W">)</Txt>
      </g>

      {/* ==================== ROW 10 ==================== */}
      {/* map(f, xs)  (map=R, (f, xs)=W) */}
      <g transform="translate(198, 796)">
        <Txt x={0} y={0} size={26} c="R">map</Txt>
        <Txt x={54} y={0} size={26} c="W">(f, xs)</Txt>
      </g>
      {/* filter(p)  (filter=G, (p)=W) */}
      <g transform="translate(362, 800)">
        <Txt x={0} y={0} size={26} c="G">filter</Txt>
        <Txt x={63} y={0} size={26} c="W">(p)</Txt>
      </g>
      {/* reduce(⊕)  (reduce=R, (⊕)=W) */}
      <g transform="translate(494, 798)">
        <Txt x={0} y={0} size={26} c="R">reduce</Txt>
        <Txt x={88} y={0} size={26} c="W">(⊕)</Txt>
      </g>
      {/* git push  (git=G, push=Y) */}
      <g transform="translate(646, 798)">
        <Txt x={0} y={0} size={26} c="G">git</Txt>
        <Txt x={43} y={0} size={26} c="Y">push</Txt>
      </g>
      {/* rm -rf /  (rm=R, -rf=G, /=W) */}
      <g transform="translate(776, 798)">
        <Txt x={0} y={0} size={26} c="R">rm</Txt>
        <Txt x={41} y={0} size={26} c="G">-rf</Txt>
        <Txt x={85} y={0} size={26} c="W">/</Txt>
      </g>

      {/* ==================== ROW 11 ==================== */}
      {/* SELECT * FROM db  (SELECT=W, *=R, FROM db=W) */}
      <g transform="translate(172, 874)">
        <Txt x={0} y={0} size={25} c="W">SELECT</Txt>
        <Txt x={100} y={2} size={27} c="R">*</Txt>
        <Txt x={121} y={0} size={25} c="W">FROM db</Txt>
      </g>
      {/* /^[a-z]+$/  (/=W, ^[a-z]+$=G, /=W) */}
      <g transform="translate(426, 860)">
        <Txt x={0} y={0} size={26} c="W">/</Txt>
        <Txt x={12} y={0} size={26} c="G">^[a-z]+$</Txt>
        <Txt x={129} y={0} size={26} c="W">/</Txt>
      </g>
      {/* BFS: O(V+E)  (BFS:=W, O(=G, V+E=Y, )=W) */}
      <g transform="translate(590, 860)">
        <Txt x={0} y={0} size={25} c="W">BFS:</Txt>
        <Txt x={63} y={0} size={25} c="G">O(</Txt>
        <Txt x={91} y={0} size={25} c="Y">V+E</Txt>
        <Txt x={141} y={0} size={25} c="W">)</Txt>
      </g>
      {/* P ?= NP  (P=G, ?==W, NP=R) */}
      <g transform="translate(772, 870)">
        <Txt x={0} y={0} size={27} c="G">P</Txt>
        <Txt x={25} y={0} size={27} c="W">?=</Txt>
        <Txt x={63} y={0} size={27} c="R">NP</Txt>
      </g>

      {/* ==================== ROW 12 ==================== */}
      {/* DFS(u): vis[u]=1  (DFS(u):=W, vis[u]=R, ==W, 1=Y) */}
      <g transform="translate(126, 945)">
        <Txt x={0} y={0} size={25} c="W">DFS(u):</Txt>
        <Txt x={98} y={0} size={25} c="R">vis[u]</Txt>
        <Txt x={178} y={0} size={25} c="W">=</Txt>
        <Txt x={198} y={0} size={25} c="Y">1</Txt>
      </g>
      {/* a, b = b, a + b  (a, b=G, = b,=W, a + b=R) */}
      <g transform="translate(362, 945)">
        <Txt x={0} y={0} size={26} c="G">a, b</Txt>
        <Txt x={54} y={0} size={26} c="W">= b,</Txt>
        <Txt x={115} y={0} size={26} c="R">a + b</Txt>
      </g>
      {/* T(n) = 2T(n/2) + n  (T(n) ==W, 2T(n/2)=G, +=W, n=Y) */}
      <g transform="translate(564, 942)">
        <Txt x={0} y={0} size={25} c="W">T(n) =</Txt>
        <Txt x={83} y={0} size={25} c="G">2T(n/2)</Txt>
        <Txt x={182} y={0} size={25} c="W">+</Txt>
        <Txt x={204} y={0} size={25} c="Y">O(n)</Txt>
      </g>
      {/* NULL != 0  (NULL=R, !==W, 0=G) */}
      <g transform="translate(838, 943)">
        <Txt x={0} y={0} size={26} c="R">NULL</Txt>
        <Txt x={74} y={0} size={26} c="W">!=</Txt>
        <Txt x={106} y={0} size={26} c="G">0</Txt>
      </g>

      {/* ==================== ROW 13 ==================== */}
      {/* d[v] = min(d[v], d[u]+w)  (d[v]=G, = min(=W, d[v], d[u]+w=Y, )=W) */}
      <g transform="translate(82, 1023)">
        <Txt x={0} y={0} size={25} c="G">d[v]</Txt>
        <Txt x={54} y={0} size={25} c="W">= min(</Txt>
        <Txt x={135} y={0} size={25} c="Y">d[v], d[u]+w</Txt>
        <Txt x={286} y={0} size={25} c="W">)</Txt>
      </g>
      {/* λf.(λx.f(xx))²  (λf.=Y, (λx.f(xx))²=W) */}
      <g transform="translate(396, 1022)">
        <Txt x={0} y={0} size={25} c="Y">λf.</Txt>
        <Ch c="W">
          <Txt x={38} y={0} size={25}>(λx.f(xx))</Txt>
          <Txt x={150} y={-12} size={17}>2</Txt>
        </Ch>
      </g>
      {/* while (!done) work();  (while=W, (!done)=Y, work();=G) */}
      <g transform="translate(578, 1023)">
        <Txt x={0} y={0} size={24} c="W">while</Txt>
        <Txt x={72} y={0} size={24} c="Y">(!done)</Txt>
        <Txt x={165} y={0} size={24} c="G">work();</Txt>
      </g>
      {/* 0x5F3759DF  (0x=R, 5F37=Y, 59DF=W) */}
      <g transform="translate(866, 1024)">
        <Txt x={0} y={0} size={23} c="R">0x</Txt>
        <Txt x={31} y={0} size={23} c="Y">5F37</Txt>
        <Txt x={93} y={0} size={23} c="W">59DF</Txt>
      </g>

      {/* ==================== ROW 14 (BASE) ==================== */}
      {/* printf("Hello, World!");  (printf(=W, "Hello,=R, World!"=Y, );=W) */}
      <g transform="translate(62, 1114)">
        <Txt x={0} y={0} size={26} c="W">printf(</Txt>
        <Txt x={90} y={0} size={26} c="R">&quot;Hello,</Txt>
        <Txt x={183} y={0} size={26} c="Y">World!&quot;</Txt>
        <Txt x={282} y={0} size={26} c="W">);</Txt>
      </g>
      {/* O(1) < O(log n) < O(n)  (O(1)=G, < O(log n) <=W, O(n)=G) */}
      <g transform="translate(382, 1114)">
        <Txt x={0} y={0} size={26} c="G">O(1)</Txt>
        <Txt x={62} y={0} size={26} c="W">&lt; O(log n) &lt;</Txt>
        <Txt x={227} y={0} size={26} c="G">O(n)</Txt>
      </g>
      {/* H(X) = −∑ p(x) log₂ p(x)  (H(X) = −=W, ∑ p(x)=G, log₂=W, p(x)=G) */}
      <g transform="translate(702, 1113)">
        <Txt x={0} y={0} size={26} c="W">H(X) = −</Txt>
        <Txt x={115} y={0} size={26} c="G">Σ p(x)</Txt>
        <Ch c="W">
          <Txt x={198} y={0} size={26}>log</Txt>
          <Txt x={237} y={6} size={17}>2</Txt>
        </Ch>
        <Txt x={253} y={0} size={26} c="G">p(x)</Txt>
      </g>

      {/* ==================== TRUNK: CORE PROGRAMMING TRUTHS ==================== */}
      {/* Row 1: input → process → output  (input=Y, → process →=W, output=R) */}
      <g transform="translate(394, 1212)">
        <Txt x={0} y={0} size={23} c="Y">input</Txt>
        <Ch c="W">
          <RightArrow x={66} y={-8} w={18} />
          <Txt x={91} y={0} size={23}>process</Txt>
          <RightArrow x={182} y={-8} w={18} />
        </Ch>
        <Txt x={208} y={0} size={23} c="R">output</Txt>
      </g>

      {/* Row 2: code = data  (code=Y, ==W, data=R) */}
      <g transform="translate(466, 1253)">
        <Txt x={0} y={0} size={26} c="Y">code</Txt>
        <Txt x={68} y={-1} size={25} c="W">=</Txt>
        <Txt x={94} y={0} size={26} c="R">data</Txt>
      </g>

      {/* Row 3: return 0;  (all W) */}
      <g transform="translate(480, 1294)">
        <Txt x={0} y={0} size={26} c="W">return 0;</Txt>
      </g>
        </g>
      </TreeChannelContext.Provider>
    );
  }
);
