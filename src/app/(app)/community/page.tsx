"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, ThumbsUp, Search, Plus, Clock, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

interface Post {
  id: string;
  author: string;
  avatar: string;
  location: string;
  category: string;
  title: string;
  body: string;
  likes: number;
  replies: number;
  liked: boolean;
  timestamp: string;
  tags: string[];
}

const categories = ["All", "Pest & Disease", "Weather", "Market", "Soil & Fertilizer", "Seeds & Varieties", "Government Schemes", "General"];

const initialPosts: Post[] = [
  {
    id: "p1", author: "Ramesh Yadav", avatar: "RY", location: "Nashik, Maharashtra", category: "Pest & Disease",
    title: "White fly attack on my tomatoes — what worked for me",
    body: "My tomato crop was badly affected by whitefly last season. I tried neem oil spray (5ml/litre) every 5 days and also yellow sticky traps. Within 3 weeks, infestation dropped by 80%. Sharing this for others who face the same issue. Also, avoid overhead irrigation as it spreads the pest.",
    likes: 47, replies: 12, liked: false, timestamp: "2 days ago", tags: ["tomato", "whitefly", "organic"],
  },
  {
    id: "p2", author: "Sita Devi", avatar: "SD", location: "Pune, Maharashtra", category: "Soil & Fertilizer",
    title: "Results of my soil health card — Black cotton soil tips",
    body: "Got my soil health card done from the agriculture department. My Black soil was deficient in Zinc and Boron. The extension officer recommended Zinc Sulphate at 25kg/hectare as basal dose. Sharing my experience — it is FREE from government! Contact your nearest Krishi Vigyan Kendra.",
    likes: 32, replies: 8, liked: false, timestamp: "4 days ago", tags: ["soil-health-card", "black-soil", "zinc"],
  },
  {
    id: "p3", author: "Amit Singh", avatar: "AS", location: "Lucknow, UP", category: "Market",
    title: "FPO registration helped me get ₹200 more per quintal",
    body: "Joined a Farmer Producer Organization last year. We pool our wheat together and negotiate directly with flour mills. Got ₹2520/qtl while individual farmers got ₹2300. The process took 2 months but totally worth it. Any farmers from UP interested in forming an FPO, let us connect!",
    likes: 89, replies: 24, liked: false, timestamp: "1 week ago", tags: ["FPO", "wheat", "market-price"],
  },
  {
    id: "p4", author: "Kavitha Reddy", avatar: "KR", location: "Warangal, Telangana", category: "Seeds & Varieties",
    title: "BPT 5204 vs MTU 7029 rice — my 2-season comparison",
    body: "Grew both varieties for 2 seasons on my 3-acre field. BPT 5204 (Sona Masuri) gave 28 quintals/acre but needs more water. MTU 7029 gave 25 quintals but saved 30% on irrigation. With water scarcity in our area, I am switching fully to MTU 7029 next season.",
    likes: 56, replies: 15, liked: false, timestamp: "2 weeks ago", tags: ["rice", "variety-comparison", "water-saving"],
  },
  {
    id: "p5", author: "Gurpreet Singh", avatar: "GS", location: "Amritsar, Punjab", category: "Government Schemes",
    title: "PMFBY crop insurance claim process — my experience",
    body: "Filed a claim under PMFBY after hailstorm damaged 40% of my wheat. The process: 1) Inform within 72hrs of loss, 2) Crop survey by insurance company, 3) Claim in 45 days. I received ₹18,000 compensation for 2 acres. Register at pmfby.gov.in before sowing season!",
    likes: 104, replies: 31, liked: false, timestamp: "3 weeks ago", tags: ["PMFBY", "crop-insurance", "wheat"],
  },
];

export default function CommunityPage() {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showNewPost, setShowNewPost] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [newCategory, setNewCategory] = useState("General");
  const { toast } = useToast();

  const filtered = posts.filter((p) => {
    const matchCat = selectedCategory === "All" || p.category === selectedCategory;
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.body.toLowerCase().includes(search.toLowerCase()) ||
      p.tags.some((t) => t.includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  function handleLike(id: string) {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, likes: p.liked ? p.likes - 1 : p.likes + 1, liked: !p.liked } : p
      )
    );
  }

  function handlePost() {
    if (!newTitle.trim() || !newBody.trim()) return;
    const newPost: Post = {
      id: `p${Date.now()}`, author: "You", avatar: "YO", location: "Your Location",
      category: newCategory, title: newTitle, body: newBody,
      likes: 0, replies: 0, liked: false, timestamp: "Just now", tags: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    setNewTitle(""); setNewBody(""); setShowNewPost(false);
    toast({ title: "Post Published!", description: "Your post is now visible to the community." });
  }

  return (
    <div className="container mx-auto max-w-5xl py-12 px-4">
      <div className="text-center space-y-2 mb-10">
        <h1 className="text-4xl font-extrabold text-foreground sm:text-5xl font-headline">Community Forum</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Connect with farmers across India. Share knowledge, ask questions, and learn together.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search posts..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>
        <Button onClick={() => setShowNewPost(!showNewPost)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" /> New Post
        </Button>
      </div>

      {showNewPost && (
        <Card className="bg-card mb-6 border-primary/30">
          <CardHeader><CardTitle className="text-base">Share with the Community</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-3">
              <Input placeholder="Post title..." value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="flex-1" />
              <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="bg-input border border-border rounded-md px-3 py-2 text-sm text-foreground">
                {categories.slice(1).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <Textarea placeholder="Describe your experience, question or tip..." value={newBody} onChange={(e) => setNewBody(e.target.value)} rows={4} />
            <div className="flex gap-2">
              <Button onClick={handlePost} disabled={!newTitle.trim() || !newBody.trim()}>Publish Post</Button>
              <Button variant="outline" onClick={() => setShowNewPost(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setSelectedCategory(cat)}
            className={cn("px-3 py-1.5 rounded-full text-sm border transition-colors",
              selectedCategory === cat ? "border-primary bg-primary/20 text-primary" : "border-border text-muted-foreground hover:border-primary/50")}>
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.length === 0 && (
          <Card className="bg-card text-center py-12">
            <CardContent>
              <MessageSquare className="mx-auto h-10 w-10 opacity-30 mb-3" />
              <p className="text-muted-foreground">No posts found. Be the first to post!</p>
            </CardContent>
          </Card>
        )}
        {filtered.map((post) => (
          <Card key={post.id} className="bg-card hover:border-primary/30 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold shrink-0">{post.avatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <span className="font-semibold text-sm">{post.author}</span>
                      <span className="text-muted-foreground text-xs ml-2">{post.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">{post.category}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" />{post.timestamp}</span>
                    </div>
                  </div>
                  <h3 className="font-semibold mt-2 mb-1">{post.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-3">{post.body}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {post.tags.map((tag) => (
                      <span key={tag} className="text-xs text-primary/70 flex items-center gap-0.5"><Tag className="h-2.5 w-2.5" />{tag}</span>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/40">
                    <button onClick={() => handleLike(post.id)} className={cn("flex items-center gap-1.5 text-sm transition-colors", post.liked ? "text-primary" : "text-muted-foreground hover:text-foreground")}>
                      <ThumbsUp className={cn("h-4 w-4", post.liked && "fill-primary")} />{post.likes}
                    </button>
                    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MessageSquare className="h-4 w-4" />{post.replies} {post.replies === 1 ? "reply" : "replies"}
                    </span>
                    <Button variant="ghost" size="sm" className="ml-auto text-xs h-7">Read & Reply</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
