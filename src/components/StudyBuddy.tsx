import { motion } from "motion/react";
import { Sparkles, HelpCircle } from "lucide-react";

interface StudyBuddyProps {
  name: string;
  level: number;
  xp: number;
  streak: number;
  creditRating: 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC' | 'D' | 'F';
}

export default function StudyBuddy({ name, level, xp, streak, creditRating }: StudyBuddyProps) {
  const getNextLevelXP = () => level * 100;
  const xpPercentage = Math.min(100, (xp / getNextLevelXP()) * 100);

  // Determine companion properties based on Credit Rating (Cute Baby Dragon 'Yongyong')
  let ratingLabel = "초건전";
  let statusColor = "from-emerald-500 to-green-600";
  let textColor = "text-emerald-500";
  let shadowColor = "rgba(16, 185, 129, 0.4)";
  let characterStateHTML = null;

  switch (creditRating) {
    case 'AAA':
    case 'AA':
      ratingLabel = creditRating === 'AAA' ? "✨ 우주 초월 신용 수호룡 ✨ (AAA)" : "💖 자산 지킴이 아기 드래곤 (AA)";
      statusColor = "from-teal-400 to-emerald-500";
      textColor = "text-emerald-500 font-extrabold";
      shadowColor = "rgba(16, 185, 129, 0.45)";
      characterStateHTML = (
        <svg viewBox="0 0 120 120" className="w-36 h-36 mx-auto">
          <defs>
            <linearGradient id="dragonGradAAA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2dd4bf" />
              <stop offset="60%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="bellyGradAAA" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e2fdf5" stopOpacity="1" />
              <stop offset="100%" stopColor="#ccfbf1" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="hornGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#facc15" />
            </linearGradient>
            <linearGradient id="goldCoin" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
            <radialGradient id="blushAAA" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fda4af" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#fda4af" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Golden celestial rings */}
          <motion.circle 
            cx="60" cy="60" r="54" 
            fill="none" 
            stroke="#fbbf24" 
            strokeWidth="2" 
            strokeDasharray="8,6"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
          />

          <motion.circle 
            cx="60" cy="60" r="49" 
            fill="none" 
            stroke="#2dd4bf" 
            strokeWidth="1" 
            strokeDasharray="4,8"
            opacity="0.5"
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
          />

          {/* Sparkly dynamic stars */}
          <motion.path 
            d="M 22,24 L 24,28 L 28,29 L 24,30 L 22,34 L 20,30 L 16,29 L 20,28 Z" 
            fill="#fde047" 
            animate={{ scale: [0.8, 1.3, 0.8], opacity: [0.7, 1, 0.7] }} 
            transition={{ repeat: Infinity, duration: 2 }} 
          />
          <motion.path 
            d="M 98,28 L 100,31 L 103,32 L 100,33 L 98,36 L 96,33 L 93,32 L 96,31 Z" 
            fill="#a5b4fc" 
            animate={{ scale: [1.2, 0.7, 1.2], opacity: [0.8, 0.4, 0.8] }} 
            transition={{ repeat: Infinity, duration: 2.5, delay: 0.5 }} 
          />

          {/* Flapping Golden Dragon Wings */}
          {/* Left Wing */}
          <motion.g
            animate={{ rotate: [-10, 15, -10] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="origin-right"
            style={{ transformOrigin: "35px 70px" }}
          >
            <path d="M 34,68 C 15,55 10,72 32,77 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="1" />
            <path d="M 30,70 C 18,62 16,71 28,74" fill="none" stroke="#ca8a04" strokeWidth="1" />
          </motion.g>

          {/* Right Wing */}
          <motion.g
            animate={{ rotate: [10, -15, 10] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="origin-left"
            style={{ transformOrigin: "86px 70px" }}
          >
            <path d="M 86,68 C 105,55 110,72 88,77 Z" fill="#facc15" stroke="#ca8a04" strokeWidth="1" />
            <path d="M 90,70 C 102,62 104,71 92,74" fill="none" stroke="#ca8a04" strokeWidth="1" />
          </motion.g>

          {/* Cute Curly Dragon Tail */}
          <path d="M 84,80 C 102,82 104,96 95,98 Q 90,99 94,93" fill="none" stroke="#059669" strokeWidth="6" strokeLinecap="round" />
          <path d="M 84,80 C 102,82 104,96 95,98 Q 90,99 94,93" fill="none" stroke="#10b981" strokeWidth="4" strokeLinecap="round" />
          {/* Heart/Flame on tail tip */}
          <polygon points="94,91 97,87 99,91 95,94" fill="#facc15" />

          {/* Floating Crown with cute swing */}
          <motion.g
            animate={{ y: [0, -4, 0], rotate: [-2, 2, -2] }}
            transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
          >
            <path 
              d="M 50,15 L 53,24 L 60,17 L 67,24 L 70,15 L 68,28 L 52,28 Z" 
              fill="url(#goldCoin)" 
              stroke="#ca8a04" 
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Jewels on crown */}
            <circle cx="50" cy="14" r="1.5" fill="#f43f5e" />
            <circle cx="60" cy="16" r="1.5" fill="#3b82f6" />
            <circle cx="70" cy="14" r="1.5" fill="#f43f5e" />
          </motion.g>

          {/* Cute Dragon Horns */}
          <path d="M 46,31 Q 42,21 44,19 Q 47,19 49,27 Z" fill="url(#hornGrad)" stroke="#d97706" strokeWidth="1" />
          <path d="M 74,31 Q 78,21 76,19 Q 73,19 71,27 Z" fill="url(#hornGrad)" stroke="#d97706" strokeWidth="1" />
          
          {/* Chubby Round Dragon Body */}
          <ellipse cx="60" cy="68" rx="27" ry="25" fill="url(#dragonGradAAA)" />
          {/* Cute Creamy Dragon Belly */}
          <ellipse cx="60" cy="74" rx="17" ry="15" fill="url(#bellyGradAAA)" />

          {/* Little back spikes */}
          <polygon points="42,43 45,46 39,47" fill="#f59e0b" />
          <polygon points="78,43 75,46 81,47" fill="#f59e0b" />
          
          {/* Adorable Chubby Rosy Cheeks */}
          <ellipse cx="40" cy="71" rx="8" ry="6" fill="url(#blushAAA)" />
          <ellipse cx="80" cy="71" rx="8" ry="6" fill="url(#blushAAA)" />
          <circle cx="40" cy="70" r="3" fill="#f43f5e" opacity="0.3" />
          <circle cx="80" cy="70" r="3" fill="#f43f5e" opacity="0.3" />

          {/* Twinkly Anime Eyes - Giant & Sweet */}
          <circle cx="47" cy="56" r="5" fill="#0f172a" />
          {/* Starry glints */}
          <circle cx="45.5" cy="54" r="2" fill="#ffffff" />
          <circle cx="48.5" cy="58" r="0.9" fill="#ffffff" />
          
          <circle cx="73" cy="56" r="5" fill="#0f172a" />
          {/* Starry glints */}
          <circle cx="71.5" cy="54" r="2" fill="#ffffff" />
          <circle cx="74.5" cy="58" r="0.9" fill="#ffffff" />

          {/* Tiny Pink Snout with Nose Holes */}
          <ellipse cx="60" cy="62" rx="2.5" ry="1.5" fill="#10b981" stroke="#047857" strokeWidth="0.8" />
          <circle cx="59.2" cy="62" r="0.4" fill="#047857" />
          <circle cx="60.8" cy="62" r="0.4" fill="#047857" />

          {/* Happy dragon baby smile */}
          <path d="M 56,66 Q 60,69 64,66" fill="none" stroke="#047857" strokeWidth="1.8" strokeLinecap="round" />
          
          {/* Cute Tiny Paws holding a Shiny Gold Credit Coin */}
          <motion.g 
            animate={{ scale: [1, 1.08, 1], rotate: [-2, 2, -2] }} 
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            className="origin-center"
            style={{ transformOrigin: "60px 78px" }}
          >
            {/* Golden Rich Coin */}
            <circle cx="60" cy="78" r="9" fill="url(#goldCoin)" stroke="#ca8a04" strokeWidth="1" />
            <circle cx="60" cy="78" r="6" fill="none" stroke="#fef08a" strokeWidth="0.8" />
            <text x="60" y="80.5" fill="#854d0e" fontSize="7" fontWeight="black" textAnchor="middle" fontFamily="sans-serif">₩</text>
            
            {/* Chubby little green grab claws */}
            <circle cx="49" cy="78" r="3" fill="#10b981" stroke="#047857" strokeWidth="0.8" />
            <circle cx="71" cy="78" r="3" fill="#10b981" stroke="#047857" strokeWidth="0.8" />
          </motion.g>

          {/* Adorable little dragon feet */}
          <ellipse cx="45" cy="93" rx="4" ry="2.5" fill="#059669" />
          <ellipse cx="75" cy="93" rx="4" ry="2.5" fill="#059669" />
        </svg>
      );
      break;
    case 'A':
    case 'BBB':
      ratingLabel = "🎓 안경 쓴 똑똑이 우등생 스마트 용용이 (A ~ BBB)";
      statusColor = "from-indigo-400 to-sky-500";
      textColor = "text-indigo-600 font-extrabold";
      shadowColor = "rgba(99, 102, 241, 0.35)";
      characterStateHTML = (
        <svg viewBox="0 0 120 120" className="w-36 h-36 mx-auto">
          <defs>
            <linearGradient id="dragonGradSmart" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#4f46e5" />
            </linearGradient>
            <radialGradient id="smartBlushDrag" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fecdd3" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#fecdd3" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Academic Orbits */}
          <motion.circle 
            cx="60" cy="62" r="52" 
            fill="none" 
            stroke="#a5b4fc" 
            strokeWidth="1.5" 
            strokeDasharray="6,8"
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
          />

          {/* Flapping Wings */}
          {/* Left Wing */}
          <motion.g
            animate={{ rotate: [-8, 12, -8] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            className="origin-right"
            style={{ transformOrigin: "35px 70px" }}
          >
            <path d="M 34,68 C 15,55 10,72 32,77 Z" fill="#6366f1" stroke="#4f46e5" strokeWidth="1" />
          </motion.g>

          {/* Right Wing */}
          <motion.g
            animate={{ rotate: [8, -12, 8] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            className="origin-left"
            style={{ transformOrigin: "86px 70px" }}
          >
            <path d="M 86,68 C 105,55 110,72 88,77 Z" fill="#6366f1" stroke="#4f46e5" strokeWidth="1" />
          </motion.g>

          {/* Floating Spark of Idea */}
          <motion.g
            animate={{ y: [0, -4, 0], opacity: [0.7, 1, 0.7] }}
            transition={{ repeat: Infinity, duration: 1.8 }}
            className="origin-center"
          >
            <circle cx="60" cy="12" r="2.5" fill="#fbbf24" stroke="#d97706" strokeWidth="0.8" />
            <line x1="60" y1="7" x2="60" y2="9" stroke="#fbbf24" strokeWidth="0.8" />
            <line x1="56" y1="10" x2="54" y2="9" stroke="#fbbf24" strokeWidth="0.8" />
            <line x1="64" y1="10" x2="66" y2="9" stroke="#fbbf24" strokeWidth="0.8" />
          </motion.g>

          {/* Dragon Horns with glasses strap */}
          <path d="M 45,30 Q 41,22 43,20 Q 46,20 48,27 Z" fill="#fbbf24" stroke="#ca8a04" strokeWidth="1" />
          <path d="M 75,30 Q 79,22 77,20 Q 74,20 72,27 Z" fill="#fbbf24" stroke="#ca8a04" strokeWidth="1" />
          
          {/* Smart Graduate Cap */}
          <motion.g
            animate={{ rotate: [-2, 2, -2] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          >
            <polygon points="60,20 78,26 60,32 42,26" fill="#1e1b4b" stroke="#312e81" strokeWidth="1" />
            <rect x="57" y="28" width="6" height="4" fill="#1e1b4b" />
            <path d="M 73,27 L 76,33 L 76,39" fill="none" stroke="#fbbf24" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="76" cy="40" r="1.5" fill="#fbbf24" />
          </motion.g>

          {/* Chubby Dragon Body */}
          <ellipse cx="60" cy="70" rx="27" ry="24" fill="url(#dragonGradSmart)" />
          <ellipse cx="60" cy="75" rx="17" ry="14" fill="#fffbeb" />

          {/* Round Retro Glasses with thick rim */}
          <circle cx="47" cy="58" r="9.5" fill="none" stroke="#1e1b4b" strokeWidth="2.2" />
          <circle cx="73" cy="58" r="9.5" fill="none" stroke="#1e1b4b" strokeWidth="2.2" />
          <line x1="56.5" y1="58" x2="63.5" y2="58" stroke="#1e1b4b" strokeWidth="2.2" />

          {/* Sparkling eyes behind glasses */}
          <circle cx="47" cy="58" r="3" fill="#0f172a" />
          <circle cx="45.5" cy="56.5" r="1" fill="#ffffff" />
          
          <circle cx="73" cy="58" r="3" fill="#0f172a" />
          <circle cx="71.5" cy="56.5" r="1" fill="#ffffff" />

          {/* Blush marks OVERLAPPING/under the smart glasses */}
          <ellipse cx="36" cy="65" rx="7" ry="5" fill="url(#smartBlushDrag)" />
          <ellipse cx="84" cy="65" rx="7" ry="5" fill="url(#smartBlushDrag)" />
          <text x="32" y="66" fill="#f43f5e" fontSize="5" fontWeight="black" opacity="0.6">///</text>
          <text x="80" y="66" fill="#f43f5e" fontSize="5" fontWeight="black" opacity="0.6">///</text>

          {/* Cute snout & smart look */}
          <ellipse cx="60" cy="64" rx="2.2" ry="1.2" fill="#38bdf8" />
          <line x1="56" y1="68" x2="64" y2="68" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />

          {/* Adorable paws holding a cute open textbook */}
          <motion.g
            animate={{ y: [0, -3, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="origin-center"
            style={{ transformOrigin: "60px 88px" }}
          >
            {/* Open book container */}
            <path d="M 40,75 Q 60,78 60,86 Q 60,78 80,75 L 80,85 Q 60,88 60,94 Q 60,88 40,85 Z" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1.2" />
            <path d="M 42,76 Q 60,79 60,85 L 60,93 Q 60,87 42,84 Z" fill="#ffffff" />
            <path d="M 78,76 Q 60,79 60,85 L 60,93 Q 60,87 78,84 Z" fill="#ffffff" />
            
            {/* Represent text markings in book */}
            <line x1="45" y1="80" x2="54" y2="81" stroke="#94a3b8" strokeWidth="1" />
            <line x1="45" y1="83" x2="52" y2="84" stroke="#94a3b8" strokeWidth="1" />
            <line x1="66" y1="80" x2="75" y2="81" stroke="#94a3b8" strokeWidth="1" />
            <line x1="66" y1="83" x2="73" y2="84" stroke="#94a3b8" strokeWidth="1" />

            {/* Blue cute dragon grab claws */}
            <circle cx="38" cy="80" r="2.8" fill="#38bdf8" stroke="#2563eb" strokeWidth="0.8" />
            <circle cx="82" cy="80" r="2.8" fill="#38bdf8" stroke="#2563eb" strokeWidth="0.8" />
          </motion.g>

          {/* Little toes */}
          <ellipse cx="44" cy="94" rx="4" ry="2" fill="#38bdf8" />
          <ellipse cx="76" cy="94" rx="4" ry="2" fill="#38bdf8" />
        </svg>
      );
      break;
    case 'BB':
    case 'B':
      ratingLabel = "🥺 안절부절 간절 눈망울 아기용 (BB ~ B)";
      statusColor = "from-amber-400 to-orange-500";
      textColor = "text-amber-500 font-extrabold";
      shadowColor = "rgba(245, 158, 11, 0.4)";
      characterStateHTML = (
        <svg viewBox="0 0 120 120" className="w-36 h-36 mx-auto">
          <defs>
            <linearGradient id="dragonGradWorried" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fed7aa" />
              <stop offset="60%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ea580c" />
            </linearGradient>
            <radialGradient id="worriedBlushDrag" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fecdd3" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#fecdd3" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Shivering sweat drop */}
          <motion.path 
            d="M 82,38 Q 79,45 82,47 Q 85,47 83,40 Z" 
            fill="#38bdf8"
            stroke="#0284c7"
            strokeWidth="0.5"
            animate={{ y: [-3, 14, 28], opacity: [0, 1, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeIn" }}
          />

          {/* Shivering Wings */}
          {/* Left Wing */}
          <motion.g
            animate={{ x: [-1, 1, -1] }}
            transition={{ repeat: Infinity, duration: 0.1 }}
            className="origin-right"
            style={{ transformOrigin: "35px 70px" }}
          >
            <path d="M 34,68 C 15,55 10,72 32,77 Z" fill="#ea580c" stroke="#c2410c" strokeWidth="1" />
          </motion.g>

          {/* Right Wing */}
          <motion.g
            animate={{ x: [1, -1, 1] }}
            transition={{ repeat: Infinity, duration: 0.1 }}
            className="origin-left"
            style={{ transformOrigin: "86px 70px" }}
          >
            <path d="M 86,68 C 105,55 110,72 88,77 Z" fill="#ea580c" stroke="#c2410c" strokeWidth="1" />
          </motion.g>

          {/* Shivering Chubby Dragon Body */}
          <motion.g
            animate={{ x: [-0.6, 0.6, -0.6], y: [-0.3, 0.3, -0.3] }}
            transition={{ repeat: Infinity, duration: 0.12 }}
          >
            {/* Dragon Body */}
            <ellipse cx="60" cy="70" rx="27" ry="24" fill="url(#dragonGradWorried)" />
            {/* Belly */}
            <ellipse cx="60" cy="75" rx="17" ry="14" fill="#fffbeb" />

            {/* Tiny Horns */}
            <path d="M 45,30 Q 42,23 44,21" fill="none" stroke="#ea580c" strokeWidth="3" strokeLinecap="round" />
            <path d="M 75,30 Q 78,23 76,21" fill="none" stroke="#ea580c" strokeWidth="3" strokeLinecap="round" />

            {/* Pleading Troubled Eyebrows (🥺) */}
            <path d="M 38,46 Q 44,43 48,46" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 82,46 Q 76,43 72,46" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />

            {/* CLASSIC CUTE PLEADING EYES (🥺) */}
            <ellipse cx="46" cy="56" rx="6.5" ry="6" fill="#1e293b" />
            <circle cx="44" cy="53.5" r="2.8" fill="#ffffff" />
            <circle cx="48.5" cy="58.5" r="1.1" fill="#ffffff" />

            <ellipse cx="74" cy="56" rx="6.5" ry="6" fill="#1e293b" />
            <circle cx="72" cy="53.5" r="2.8" fill="#ffffff" />
            <circle cx="76.5" cy="58.5" r="1.1" fill="#ffffff" />

            {/* Troubled blush cheeks with anime lines */}
            <circle cx="36" cy="67" r="7" fill="url(#worriedBlushDrag)" />
            <circle cx="84" cy="67" r="7" fill="url(#worriedBlushDrag)" />
            <text x="32" y="69" fill="#f43f5e" fontSize="6" fontWeight="black" opacity="0.7">///</text>
            <text x="80" y="69" fill="#f43f5e" fontSize="6" fontWeight="black" opacity="0.7">///</text>

            {/* Tiny snout */}
            <ellipse cx="60" cy="63" rx="2" ry="1.2" fill="#ea580c" />
            
            {/* Anxious cute wavy mouth */}
            <path d="M 54,69 Q 57,66 60,69 Q 63,72 66,69" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />

            {/* Holding Orange Alert Warning flag */}
            <motion.g
              animate={{ rotate: [-6, 6, -6] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
              className="origin-bottom-right"
              style={{ transformOrigin: "84px 84px" }}
            >
              <line x1="84" y1="84" x2="84" y2="48" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" />
              <path d="M 84,48 L 103,53 L 84,59 Z" fill="#ea580c" stroke="#c2410c" strokeWidth="1" />
              <text x="88" y="55" fill="#ffffff" fontSize="8" fontWeight="black" fontFamily="sans-serif">!</text>
            </motion.g>

            {/* Cute shivering paws */}
            <circle cx="43" cy="74" r="3" fill="#fffbeb" stroke="#f97316" strokeWidth="1" />
            <circle cx="77" cy="74" r="3" fill="#fffbeb" stroke="#f97316" strokeWidth="1" />
          </motion.g>

          {/* Tiny toes */}
          <ellipse cx="44" cy="94" rx="3.5" ry="2" fill="#ea580c" />
          <ellipse cx="76" cy="94" rx="3.5" ry="2" fill="#ea580c" />
        </svg>
      );
      break;
    default:
      // CCC, D, F
      ratingLabel = "💤 콧방울 쿨쿨 무너진 피해 아기용 (CCC ~ F)";
      statusColor = "from-rose-400 to-red-500 animate-pulse";
      textColor = "text-rose-500 font-extrabold animate-pulse";
      shadowColor = "rgba(239, 68, 68, 0.45)";
      characterStateHTML = (
        <svg viewBox="0 0 120 120" className="w-36 h-36 mx-auto">
          <defs>
            <linearGradient id="dragonGradSlumped" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="60%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <radialGradient id="sadBlushDrag" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fda4af" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#fda4af" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Warning ring */}
          <motion.circle 
            cx="60" cy="65" r="46" 
            fill="none" 
            stroke="#f43f5e" 
            strokeWidth="1.2" 
            strokeDasharray="5,10"
            animate={{ opacity: [0.1, 0.45, 0.1], scale: [0.95, 1.05, 0.95] }}
            transition={{ repeat: Infinity, duration: 2 }}
          />

          {/* Drooped wings */}
          <path d="M 34,74 C 20,68 18,78 32,80 Z" fill="#94a3b8" stroke="#64748b" strokeWidth="1" />
          <path d="M 86,74 C 100,68 102,78 88,80 Z" fill="#94a3b8" stroke="#64748b" strokeWidth="1" />

          {/* Stack of debt bill notices - Sleeping flat on them of laziness */}
          <rect x="28" y="82" width="64" height="6" rx="2" fill="#ffe4e6" stroke="#fb7185" strokeWidth="1.2" />
          <rect x="34" y="86" width="52" height="6" rx="1.5" fill="#ffe4e6" stroke="#fb7185" strokeWidth="1.2" strokeDasharray="3,3" />

          {/* Slumped Dragon Body */}
          <motion.g
            animate={{ y: [0, 2.5, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          >
            {/* Body */}
            <ellipse cx="60" cy="72" rx="27" ry="22" fill="url(#dragonGradSlumped)" />
            {/* Belly */}
            <ellipse cx="60" cy="77" rx="17" ry="12" fill="#f1f5f9" />

            {/* Drooped tiny horns */}
            <path d="M 45,34 Q 40,32 42,30" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
            <path d="M 75,34 Q 80,32 78,30" fill="none" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />

            {/* Sleeping eyes "u_u" */}
            <path d="M 40,58 Q 46,63 48,58" fill="none" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 80,58 Q 74,63 72,58" fill="none" stroke="#475569" strokeWidth="2.2" strokeLinecap="round" />

            {/* Sleeping blush */}
            <ellipse cx="36" cy="66" rx="5" ry="4" fill="url(#sadBlushDrag)" />
            <ellipse cx="84" cy="66" rx="5" ry="4" fill="url(#sadBlushDrag)" />

            {/* Sleeping SNOT BUBBLE 💤 (Expanding cartoon sleeping bubble) */}
            <motion.circle
              cx="54" cy="61" r="5"
              fill="#93c5fd"
              stroke="#60a5fa"
              strokeWidth="0.8"
              opacity="0.7"
              animate={{ 
                scale: [0.2, 1.8, 0.2], 
                opacity: [0.3, 0.8, 0.3],
                x: [0, -2, 0],
                y: [0, -1, 0]
              }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="origin-center"
            />

            {/* Mouth */}
            <ellipse cx="60" cy="66" rx="2" ry="1.5" fill="#fecdd3" stroke="#fb7185" strokeWidth="0.8" />

            {/* Band-aid on head */}
            <g transform="rotate(-15 42 42)">
              <rect x="36" y="38" width="13" height="5" rx="1.5" fill="#fde047" opacity="0.9" />
              <line x1="42.5" y1="38" x2="42.5" y2="43" stroke="#eab308" strokeWidth="1" />
            </g>

            {/* Dropped heavy sleeping paws */}
            <circle cx="44" cy="76" r="2.8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.8" />
            <circle cx="76" cy="76" r="2.8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.8" />
          </motion.g>

          {/* Dream "Z" bubbles */}
          <motion.text 
            x="84" y="36" 
            fill="#a5b4fc" 
            fontSize="9" 
            fontWeight="black"
            animate={{ y: [0, -8, -12], opacity: [0, 1, 0], x: [0, 4, 1] }}
            transition={{ repeat: Infinity, duration: 2.5, ease: "easeOut" }}
          >
            Z
          </motion.text>
          <motion.text 
            x="91" y="28" 
            fill="#818cf8" 
            fontSize="6" 
            fontWeight="black"
            animate={{ y: [0, -8, -12], opacity: [0, 1, 0], x: [0, 3, 0] }}
            transition={{ repeat: Infinity, duration: 2.5, delay: 0.8, ease: "easeOut" }}
          >
            z
          </motion.text>
        </svg>
      );
      break;
  }

  return (
    <div 
      className="bg-white border border-slate-100 rounded-[32px] p-8 shadow-xl shadow-slate-200/50 relative overflow-hidden group"
      style={{ boxShadow: `0 20px 40px -15px ${shadowColor === 'rgba(16, 185, 129, 0.4)' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(239, 68, 68, 0.08)'}` }}
    >
      {/* Decorative background aura based on status */}
      <div className={`absolute -right-16 -top-16 w-36 h-36 rounded-full bg-gradient-to-br ${statusColor} opacity-5 blur-2xl`} />

      {/* Companion Title & Level Badging */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-slate-400 font-extrabold block mb-1">My Study Companion</span>
          <h3 className="text-lg font-black text-slate-800 flex items-center gap-1.5 leading-snug font-display">
            {name || "용용이 (Yongyong)"}
            {creditRating === 'AAA' && <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />}
          </h3>
        </div>
        
        <div className="relative group/level">
          <div className="px-3.5 py-1 bg-indigo-600 text-white rounded-full font-black text-xs uppercase tracking-tight shadow-md shadow-indigo-100 flex items-center gap-1 select-none hover:scale-105 transition-transform cursor-help">
            <span>Level {level}</span>
          </div>
          
          {/* Level Info Tooltip */}
          <div className="absolute right-0 top-full mt-2 w-48 bg-slate-900 text-white text-[10px] p-2.5 rounded-xl opacity-0 group-hover/level:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl border border-slate-800 font-semibold leading-relaxed">
            <p className="border-b border-slate-800 pb-1 mb-1 font-bold text-indigo-400">레벨업 정보 🐲</p>
            공무 상환 시 획득하는 XP로 성장합니다. 다음 레벨 기준: <span className="text-amber-400 font-bold">{getNextLevelXP()} XP</span>
          </div>
        </div>
      </div>

      {/* Character Core Visual Frame */}
      <div className="py-5 flex justify-center items-center relative min-h-[190px]">
        {/* Soft circle platform */}
        <div className="w-44 h-44 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center relative shadow-sm">
          {/* Pulsing visual halo under dragon */}
          <div className="absolute inset-4 rounded-full bg-indigo-50/40 animate-pulse" />
          
          <motion.div
            animate={{ 
              y: [0, -4, 0],
              scale: creditRating === 'AAA' ? [1, 1.02, 1] : 1
            }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="relative z-10"
          >
            {characterStateHTML}
          </motion.div>
        </div>
        
        {/* Streak Bubble Indicator */}
        <div className="absolute top-2 right-4">
          {streak > 0 ? (
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white px-3.5 py-1.5 rounded-full flex items-center gap-1 text-[11px] font-black shadow-lg shadow-orange-100 animate-bounce select-none">
              <span>🔥</span>
              <span>{streak}일 연속</span>
            </div>
          ) : (
            <div className="bg-slate-100 text-slate-400 border border-slate-200/60 px-3 py-1 rounded-full text-[10px] font-bold select-none">
              스트릭 단절
            </div>
          )}
        </div>
      </div>

      {/* Progress XP Control Bar */}
      <div className="mt-4">
        <div className="flex justify-between text-[10px] font-black text-slate-400 mb-1.5 uppercase tracking-widest font-mono">
          <span>PROGRESS EXPERIENCE (XP)</span>
          <span className="text-slate-600 font-bold">{xp} / {getNextLevelXP()} XP</span>
        </div>
        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden relative">
          <motion.div 
            className={`h-full bg-gradient-to-r ${statusColor} rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: `${xpPercentage}%` }}
            transition={{ duration: 1 }}
          />
        </div>
        <p className="text-[9px] mt-1 text-slate-400 font-semibold text-right">
          의무 분량 완료 및 학습 연체 대출 상환 시 보너스 경험치가 급증합니다!
        </p>
      </div>

      {/* Credit Rating Label Pill */}
      <div className="mt-5 border-t border-slate-100 pt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 text-slate-400">
          <span className="text-[10px] font-black uppercase tracking-widest font-mono">YONGYONG CODE:</span>
          <HelpCircle className="w-3.5 h-3.5 text-slate-300 cursor-help" title="공부 부채 가동율에 대응하여 실시간으로 등급과 표정이 요동칩니다." />
        </div>
        <span className={`text-[10px] px-3 py-1 rounded-full border-2 font-black uppercase tracking-wide bg-slate-50 ${textColor} border-slate-100`}>
          {ratingLabel}
        </span>
      </div>
    </div>
  );
}
