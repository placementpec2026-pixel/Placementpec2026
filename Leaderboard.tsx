import React, { useEffect, useState } from "react";
import { 
  Trophy, 
  Medal, 
  Search,
  Calendar
} from "lucide-react";
import { motion } from "motion/react";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { UserProfile } from "../types";
import { cn } from "../lib/utils";

export default function Leaderboard() {
  const [players, setPlayers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const q = query(
          collection(db, "users"),
          orderBy("stats.codingScore", "desc"),
          limit(20)
        );
        const snapshot = await getDocs(q);
        const fetched = snapshot.docs.map(doc => ({
          ...doc.data(),
          uid: doc.id
        }) as any);
        setPlayers(fetched);
      } catch (err) {
        console.error("Error fetching leaderboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">Loading standings...</p>
      </div>
    );
  }

  const filteredPlayers = players.filter(p => 
    p.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.rollNo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const top3 = [players[1], players[0], players[2]].filter(Boolean);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16 animate-in fade-in slide-in-from-bottom-3 duration-300">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-9 h-9 bg-blue-50 border border-blue-100 rounded-lg flex items-center justify-center text-[#0a3a91]">
              <Trophy className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-800">Academic Standings</h1>
          </div>
          <p className="text-slate-500 text-xs font-medium">Department-wide coding performance scores, problem solving velocity, and consistency rankings.</p>
        </div>
        
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search student or roll number..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors text-xs font-semibold"
          />
        </div>
      </div>

      {/* Top 3 Podium */}
      {top3.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
          {top3.map((player, i) => {
            const isWinner = i === 1 && top3.length > 1;
            return (
              <motion.div 
                key={player.uid}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={cn(
                   "relative bg-white rounded-xl border p-6 flex flex-col items-center text-center space-y-4 pt-12 overflow-hidden group shadow-sm",
                   isWinner ? "border-amber-300 md:py-10 md:pt-14 md:scale-105 z-10" : "border-slate-200"
                )}
              >
                {isWinner && (
                   <div className="absolute top-0 inset-x-0 h-1.5 bg-amber-400" />
                )}
                
                <div className={cn(
                   "absolute -top-6 w-12 h-12 rounded-lg flex items-center justify-center border shadow-md transition-transform duration-200 group-hover:rotate-6",
                   i === 1 ? "bg-amber-400 text-white border-amber-500" :
                   i === 0 ? "bg-slate-300 text-slate-700 border-slate-400" :
                   "bg-rose-400 text-white border-rose-500"
                )}>
                  <Medal className="w-5 h-5" />
                </div>
                
                <div className="relative">
                   <div className="w-16 h-16 rounded-full p-0.5 bg-slate-100 shadow-sm border border-slate-200">
                      <div className="w-full h-full rounded-full overflow-hidden">
                         <img src={player.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${player.displayName}`} alt="" />
                      </div>
                   </div>
                </div>
                
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-slate-800">{player.displayName}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {player.rollNo || "Registration Active"}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-50 w-full">
                  <p className="text-3xl font-extrabold text-slate-800">{player.stats?.codingScore || 0}</p>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-1">Coding Points</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="px-6 py-4">Rank</th>
                <th className="px-6 py-4">Student Details</th>
                <th className="px-6 py-4">Coding Score</th>
                <th className="px-6 py-4">Assessment Metrics</th>
                <th className="px-6 py-4">Academic Streak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPlayers.map((player, idx) => (
                <tr key={player.uid} className="group hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                     <div className={cn(
                       "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs border",
                       idx === 0 ? "bg-amber-50 text-amber-700 border-amber-200" : 
                       idx === 1 ? "bg-slate-50 text-slate-600 border-slate-200" :
                       "text-slate-400 border-transparent bg-transparent"
                     )}>
                       {idx + 1}
                     </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-50 border border-slate-200">
                        <img src={player.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${player.displayName}`} alt="" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm leading-none">{player.displayName}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">{player.rollNo}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-extrabold text-slate-800 text-base">{player.stats?.codingScore || 0}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1.5">
                       <span className="px-2 py-0.5 bg-blue-50 border border-blue-100 rounded text-[9px] font-bold uppercase tracking-wide text-blue-700 w-fit">
                         {player.stats?.problemsSolved || 0} Problems Solved
                       </span>
                       <div className="w-24 h-1 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-600 transition-all duration-1000" 
                            style={{ width: `${Math.min(100, (player.stats?.problemsSolved || 0) / 2)}%` }}
                          />
                       </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-[10px] uppercase tracking-wider">
                       <Calendar className="w-3.5 h-3.5" />
                       <span>{player.stats?.streak || 0} Day Streak</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
