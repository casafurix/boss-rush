// The path itself. Each step: [key, title, note, link, link text, second link, its text]. `opt` marks side quests.
// Keys are what saved progress points to, so reword freely but never rename a key.
const yt = id => 'https://www.youtube.com/watch?v=' + id, ax = id => 'https://arxiv.org/abs/' + id
const SEASONS = [
  {t: 'Understand it, then serve it', p: [0, 1, 2, 3], d: 'From a first neuron to a model you serve yourself.'},
  {t: 'Make it small, teach it tricks', p: [4, 5], d: 'Compress a model, fine-tune one, and measure what changed.'},
  {t: 'Share it, then go deeper', p: [7, 6], d: 'Put your work where others can use it. Going deep is a side quest you can take before, after or never.'}
]
const HITS = ['Built the proof', 'Explained it without notes', 'Published the write-up']
const P = [
 {t:'Set up your workshop', boss:'The Tangle', taunt:'Feeds on driver versions.', h:8, why:'A little setup now saves a lot of frustration later.', s:[
  ['gpu','Install PyTorch with GPU support','Pick your system in the official selector. With an NVIDIA card, choose CUDA and check that torch.cuda.is_available() says True. On a recent Mac, check torch.backends.mps.is_available() instead.','https://pytorch.org/get-started/locally/','Official installer'],
  ['kaggle','Open a free Kaggle account for bigger runs','A laptop GPU with 4 GB is enough for small models. Guides from 2026 report about 30 free GPU hours a week on Kaggle once you verify your phone.','https://www.kaggle.com/docs/notebooks','Kaggle docs'],
  ['repo','Start a public learning repo','One folder per phase, with code and a short note. Your notes will be there when you forget.','https://docs.github.com/en/get-started/start-your-journey/hello-world','GitHub guide'],
  ['fork','Get a fresh copy of LLMs-from-scratch','Fork it, then clone it. Already have a fork? The original is still being updated, so press "Sync fork" on GitHub, then pull.','https://github.com/rasbt/LLMs-from-scratch','Sebastian Raschka']],
  proof:'A script in your repo that multiplies two big matrices on the CPU and then the GPU, and prints both times.',
  ask:'I installed PyTorch. Give me a 10-question check on Python, matrices and derivatives, one at a time, and tell me what to brush up.'},
 {t:'How a network learns', boss:'The Vanisher', taunt:'A gradient that fades before it reaches the first layer.', h:30, why:'Do it by hand, even if it\'s a refresher. Old courses fade.', s:[
  ['see','See it first','Short, visual, no code. Watch the first four chapters.','https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi','3Blue1Brown, neural networks'],
  ['linalg','Refresh linear algebra when you need it','Vectors, matrix multiplication and dot products are enough to begin.','https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab','3Blue1Brown, linear algebra'],
  ['micrograd','Build micrograd','A tiny learning engine in about 100 lines. If you do one thing on this page, do this.',yt('VMj-3S1tku0'),'Karpathy, Zero to Hero 1'],
  ['makemore','Build makemore','Five videos: from counting letters to a deep network that invents names.','https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ','Karpathy, Zero to Hero 2 to 6'],
  ['tensors','Get quick with tensors','Small puzzles that make PyTorch shapes feel natural.','https://github.com/srush/Tensor-Puzzles','Sasha Rush']],
  proof:'Micrograd rebuilt from an empty file, without looking. Then a name generator trained on names you collected yourself.',
  ask:'Here is my micrograd, written from memory. Review it like a strict teacher. Point at problems, but do not write the fixes for me.'},
 {t:'Build a GPT yourself', boss:'The Causal Mask', taunt:'Won\'t let you see what comes next.', h:55, why:'After this, no language model is a black box.', s:[
  ['gpt','Code a GPT from an empty file','Attention, blocks and training, in one sitting or several. This is your main build.',yt('kCc8FmEb1nY'),'Karpathy, Zero to Hero 7'],
  ['tokenizer','Build the tokenizer','Explains many odd things models do with spelling and numbers.',yt('zduSFxRajkE'),'Karpathy, Zero to Hero'],
  ['raschka','Fill the gaps with chapters 2 to 5 of the book','Same ground, slower and more complete. Go straight to whatever still feels vague, and do the exercises there.','https://github.com/rasbt/LLMs-from-scratch','Build a Large Language Model (From Scratch)'],
  ['attention','Read the paper it all came from','You can follow it now. Match each figure to your own code.',ax('1706.03762'),'Attention Is All You Need'],
  ['gpt2','Reproduce GPT-2','Where real training speed tricks first appear. About 15 extra hours, best done on Kaggle.',yt('l8pRSuU81PU'),'Karpathy, build-nanogpt'],
  ['recipe','Read a recipe for training neural networks','Training often fails without an error message. Keep this checklist open when your loss looks wrong.','https://karpathy.github.io/2019/04/25/recipe/','Karpathy, 2019']], opt:['gpt2','recipe'],
  proof:'A small GPT you trained on the TinyStories dataset, writing stories on your Raspberry Pi, with the loss chart in your README.',
  ask:'I trained a small GPT. Ask me to explain attention, the causal mask and why we scale by the square root of the key size. Push back where I am vague.'},
 {t:'How models really run', boss:'The Memory Hog', taunt:'Your GPU isn\'t slow. It\'s waiting for this one.', h:70, why:'The layer between a trained model and a fast answer.', s:[
  ['bycroft','Walk through a model in 3D','Follow one token through every layer.','https://bbycroft.net/llm','Brendan Bycroft, LLM Visualization'],
  ['brrr','Learn what "memory-bound" means','The most useful short article on speed.','https://horace.io/brrr_intro.html','Horace He, Making Deep Learning Go Brrrr'],
  ['map','Follow a full inference map','Five layers, from the model call to the serving engines. Written in September 2026.','https://www.fratepietro.com/2026/llm-inference-learning-roadmap/','Antonello Fratepietro'],
  ['reason2','Do chapter 2 of the reasoning book','Generate text with a small Qwen model, then time it with a KV cache and with torch.compile. Stop after this chapter; the rest comes in phase 5.','https://github.com/rasbt/reasoning-from-scratch/tree/main/ch02','Sebastian Raschka, reasoning-from-scratch'],
  ['kv','Add a KV cache to your own GPT','Measure words per second before and after. The same answer must come out.','https://github.com/rasbt/LLMs-from-scratch/tree/main/ch04/03_kv-cache','LLMs-from-scratch, bonus chapter'],
  ['paged','Read how serving engines share memory','The idea behind vLLM.',ax('2309.06180'),'PagedAttention paper'],
  ['vllm','Serve an open model yourself','Run a small open model with vLLM on a rented or Kaggle GPU, behind a small API of your own. Measure first-word time, speed under load and cost per million tokens.','https://github.com/vllm-project/vllm','vLLM'],
  ['mlbook','Keep an engineer\'s field notes nearby','Notes from someone who trained large models for a living. Start with the inference and compute chapters, and dip in when you need them.','https://github.com/stas00/ml-engineering','Stas Bekman, Machine Learning Engineering Open Book']], opt:['mlbook'],
  proof:'Two write-ups. One: on a small computer like a Raspberry Pi, why does a model read text so much faster than it writes? Two: at what traffic does your own vLLM server become cheaper than a paid API?',
  ask:'Help me work out the top writing speed of a model from its size and my memory bandwidth. Ask me questions until I get there myself.'},
 {t:'Make models small', boss:'The Rounder', taunt:'Has never met a decimal place it liked.', h:80, why:'The heart of it. This is what the Loyal and Bonsai teams do.', s:[
  ['mit','Take the quantization lectures','Lectures 5, 6 and 13 of the Fall 2026 course, with labs on compressing models and running one on a laptop.','https://hanlab.mit.edu/courses/2026-fall-65940','MIT 6.5940, Song Han'],
  ['quant','Write your own quantizer','Take your GPT from 16 bits to 8, 4 and 2. Start with simple rounding, and watch it break.','https://github.com/pytorch/ao','Compare with PyTorch torchao'],
  ['gptq','Read GPTQ','How to fix rounding mistakes using a little sample text.',ax('2210.17323'),'GPTQ paper'],
  ['awq','Read AWQ','Protects the few weights that matter most.',ax('2306.00978'),'AWQ paper'],
  ['bitnet','Read BitNet b1.58','Weights of only −1, 0 and +1, trained that way from the start. Then train a tiny one of your own.',ax('2402.17764'),'BitNet b1.58 paper'],
  ['bonsai','Study a real ternary 27B','Loyal compares itself with this one. Both start from a finished Qwen model instead of training from zero.','https://github.com/PrismML-Eng/Bonsai-demo','PrismML, Bonsai']],
  proof:'One chart: size, speed and accuracy of the same model at 16, 8, 4 and 2 bits, all measured on your Pi. Add a short list of what each size got wrong. Publish it with the code.',
  ask:'Here is my 4-bit quantizer and its accuracy drop. Help me find which layers cause the damage. Suggest experiments, not code.'},
 {t:'Teach a model something', boss:'The Overfitter', taunt:'Aces every question it has already seen.', h:50, why:'Training is half the job. Proving it helped is the other half.', s:[
  ['errors','Put error bars on your scores','Say a model gets 57 of 65 questions right, or 88%. With so few questions, the true figure could be anywhere from about 78% to 94%. Learn to work that out, then run your model through the standard test tool.',ax('2411.00640'),'Adding Error Bars to Evals','https://github.com/EleutherAI/lm-evaluation-harness','EleutherAI test tool'],
  ['ft','Do chapters 6 and 7 of the book','Fine-tuning for sorting text, then for following instructions.','https://github.com/rasbt/LLMs-from-scratch','LLMs-from-scratch'],
  ['lora','Understand LoRA','How people fine-tune big models on small graphics cards.',ax('2106.09685'),'LoRA paper'],
  ['smol','Take the smol course','Free and hands-on, built around small models. You earn a certificate by finishing the assignments.','https://huggingface.co/learn/smol-course/unit0/1','Hugging Face'],
  ['reason','Train a model to reason','Pick the reasoning book up again from chapter 3.','https://github.com/rasbt/reasoning-from-scratch','Sebastian Raschka, reasoning-from-scratch']],
  proof:'A small fine-tuned model that beats the one you started from, on a test set of at least 300 questions you wrote, with error bars on both scores. A few dozen can\'t tell a small win from luck. Never train on the test questions.',
  ask:'I want to fine-tune a small model for one task. Check my training data plan for anything that leaks the test questions.'},
 {t:'Go deep', boss:'The Kernel', taunt:'Pops under pressure.', side:true, h:120, why:'The hard part, for when you want more.', s:[
  ['cs1','CS336 assignment 1: basics','Tokenizer, model and optimizer with almost no starter code. You can debug it on your CPU.','https://cs336.stanford.edu/','Stanford CS336, Spring 2026'],
  ['cs2','CS336 assignment 2: systems','Profile your model and write your own fast attention. Modal offers $30 of free compute a month.','https://cs336.stanford.edu/','Stanford CS336, Spring 2026'],
  ['gpupuz','Write your first GPU code','Short puzzles that run in a free notebook.','https://github.com/srush/GPU-Puzzles','Sasha Rush'],
  ['gpumode','Join GPU MODE','Free lectures, a busy Discord and a kernel leaderboard. Start with the first few lectures.','https://github.com/gpu-mode/lectures','GPU MODE'],
  ['flash','Read FlashAttention','Then compare it with what you wrote for assignment 2.',ax('2205.14135'),'FlashAttention paper'],
  ['takehome','Try Anthropic\'s old performance take-home','Make one program run in fewer cycles on a simulated chip. Work by hand first. Anthropic invites you to email your code if you get below 1,487 cycles, though the README says that number may change. It\'s an invitation, not a job offer.','https://github.com/anthropics/original_performance_takehome','The take-home','https://www.anthropic.com/engineering/AI-resistant-technical-evaluations','why they retired it']], opt:['takehome'],
  proof:'Assignments 1 and 2 finished, with a post on one thing you made faster: the profile before, the change, and the profile after.',
  ask:'Here is the profiler output for my training loop. Ask me what I think the bottleneck is before you tell me.'},
 {t:'Share what you built', boss:'The Gatekeeper', taunt:'Lets nothing through without a review.', h:45, why:'Explaining and contributing is how it sticks. The open source steps can start alongside phase 3.', s:[
  ['oss1','Make a first open source fix','Docs, a test or a small bug. Read the contributing rules first, including what they say about AI-written code.','https://github.com/ggml-org/llama.cpp/blob/master/CONTRIBUTING.md','llama.cpp'],
  ['oss2','Then one real improvement','Pick a compression or serving tool you\'ve already used in your own projects.','https://github.com/vllm-project/llm-compressor','llm-compressor, by the vLLM project'],
  ['posts','Polish your three best write-ups','You published one per phase, so this is editing. KV cache, quantization on a Pi and your fine-tune are the strongest. Include what failed.','https://huggingface.co/blog','Hugging Face blog, for style'],
  ['pitch','Teach one phase to someone','Give a short talk or walk a friend through it. Their questions show you what you don\'t understand yet. A real skills list helps you spot gaps too.','https://jobs.nvidia.com/careers/job/893393884394','NVIDIA inference role, as a skills checklist'],
  ['labprep','See how AI labs test engineers','Anthropic expects take-homes and live interviews without AI unless it says otherwise. Try two timed problems out loud with a friend, unaided.','https://openai.com/interview-guide/','OpenAI interview guide','https://www.anthropic.com/candidate-ai-guidance','Anthropic\'s AI rules for candidates'],
  ['labviews','Form your own view on AI safety','Read both, then write down one thing each company does that you would do differently, and why.','https://openai.com/charter/','OpenAI Charter','https://www.anthropic.com/news/core-views-on-ai-safety','Anthropic, core views on AI safety']], opt:['labprep','labviews'],
  hits:['One pull request merged','Three write-ups polished','One-page summary finished'],
  proof:'One merged pull request, three public write-ups, and a one-page summary of the whole path that opens with measured results.',
  ask:'Act as a tough technical reviewer. Ask me about KV cache, quantization and one of my projects, then grade me honestly.'}
]
// Progress saved by the first version of this page used positions, not keys.
const OLD_IDS = [['gpu','kaggle','repo','fork'],['see','linalg','micrograd','makemore','tensors'],['gpt','tokenizer','raschka','gpt2','attention'],['bycroft','brrr','map','kv','paged','vllm'],['mit','quant','gptq','awq','bitnet','bonsai'],['ft','lora','smol','errors','reason'],['cs1','cs2','gpupuz','gpumode','flash'],['oss1','oss2','posts','pitch']]
const LV = {
 beginner:'Start at phase 1 and take it slowly. Do the linear algebra videos first, and expect makemore to need two passes.',
 okay:'Start at phase 1 and follow it as written. Use the maths videos only when something stops you.',
 strong:'Try micrograd from memory first. If it takes one evening, skim the rest of phase 1 and go to phase 2.'}

/* ---------- DSA track ---------- */
// A LeetCode problem. The third part is a nudge, hidden until asked for. Keys start with lc-, which also puts them in the redo pile.
const lc = (slug, t, diff, nudge) => ['lc-' + slug, t, nudge, `https://leetcode.com/problems/${slug}/`, `LeetCode, ${diff.toLowerCase()}`]
const DHITS = ['Solved two unseen problems, no hints', 'Explained the pattern out loud', 'Cleared this phase\'s redo pile']
const drill = t => `I just finished a set of LeetCode problems on ${t}. Pick one medium problem on it that isn't in the NeetCode 150, and give me 25 minutes. Give hints only when I ask, one at a time, and never the full solution. Then review my code and ask me for its time and space cost.`
// New phases go at the end of P: saved boss hits are stored by position.
P.push(
 {t:'Arrays and hashing', boss:'The Collider', taunt:'Two keys, one bucket, no manners.', h:8, why:'Most problems get easier once you can look things up instantly.', hits:DHITS, s:[
  ['neetmap','Look over the whole map','One page that shows which topics lead to which. Come back here for a short video whenever a topic is new to you, before you try its problems.','https://neetcode.io/roadmap','NeetCode roadmap'],
  lc('contains-duplicate','Contains Duplicate','Easy','What could you remember about the numbers you have already passed?'),
  lc('valid-anagram','Valid Anagram','Easy','The order of the letters doesn\'t matter. What does?'),
  lc('two-sum','Two Sum','Easy','Standing on one number, you know exactly which other number you need. Have you seen it?'),
  lc('group-anagrams','Group Anagrams','Medium','What could two anagrams share that you could use as a label?'),
  lc('top-k-frequent-elements','Top K Frequent Elements','Medium','A count can never be larger than the length of the list. Can that save you a sort?'),
  lc('product-of-array-except-self','Product of Array Except Self','Medium','Split the answer into everything on the left and everything on the right.'),
  lc('longest-consecutive-sequence','Longest Consecutive Sequence','Medium','Only start counting from a number that begins a run. How can you tell?')],
  proof:'Two medium problems on this topic that you\'ve never seen, 25 minutes each, solved without hints.', ask:drill('arrays and hashing')},
 {t:'Two pointers and sliding window', boss:'The Pincer', taunt:'Closes in from both sides.', h:9, why:'Turns a slow loop inside a loop into a single pass.', hits:DHITS, s:[
  lc('valid-palindrome','Valid Palindrome','Easy','Read it from both ends at once.'),
  lc('best-time-to-buy-and-sell-stock','Best Time to Buy and Sell Stock','Easy','If you sold today, which earlier day would you wish you had bought on?'),
  lc('two-sum-ii-input-array-is-sorted','Two Sum II','Medium','It\'s sorted. If the total is too big, which end should move?'),
  lc('3sum','3Sum','Medium','Fix one number and you have a problem you already solved. Watch for repeats.'),
  lc('container-with-most-water','Container With Most Water','Medium','Which wall is holding you back? Moving the other one can\'t help.'),
  lc('longest-substring-without-repeating-characters','Longest Substring Without Repeating Characters','Medium','Grow on the right. When something breaks, shrink from the left.'),
  lc('longest-repeating-character-replacement','Longest Repeating Character Replacement','Medium','In any window, which letters are cheapest to change?')],
  proof:'Two medium problems on this topic that you\'ve never seen, 25 minutes each, solved without hints.', ask:drill('two pointers and sliding window')},
 {t:'Stacks and binary search', boss:'The Overflow', taunt:'Just one more on top. It\'ll be fine.', h:9, why:'Two small tools that turn up inside much bigger problems.', hits:DHITS, s:[
  lc('valid-parentheses','Valid Parentheses','Easy','Which open bracket has to close first?'),
  lc('evaluate-reverse-polish-notation','Evaluate Reverse Polish Notation','Medium','When you meet an operator, which two numbers does it want?'),
  lc('min-stack','Min Stack','Medium','What was the minimum at the moment each item was added?'),
  lc('daily-temperatures','Daily Temperatures','Medium','Keep the days that are still waiting for a warmer one.'),
  lc('binary-search','Binary Search','Easy','Write it from memory. Decide first whether the right end is included.'),
  lc('search-a-2d-matrix','Search a 2D Matrix','Medium','Unroll the rows into one long sorted list.'),
  lc('koko-eating-bananas','Koko Eating Bananas','Medium','Don\'t search the piles. Search the possible speeds.'),
  lc('find-minimum-in-rotated-sorted-array','Find Minimum in Rotated Sorted Array','Medium','Compare the middle with the right end. Which half is out of order?')],
  proof:'Two medium problems on this topic that you\'ve never seen, 25 minutes each, solved without hints.', ask:drill('stacks and binary search')},
 {t:'Linked lists and trees', boss:'The Upside-Down Tree', taunt:'Root at the top. Leaves at the bottom. Don\'t ask.', h:9, why:'Where recursion stops being scary.', hits:DHITS, s:[
  lc('reverse-linked-list','Reverse Linked List','Easy','Draw three boxes. What must you save before you turn an arrow around?'),
  lc('merge-two-sorted-lists','Merge Two Sorted Lists','Easy','A pretend first node saves you a lot of special cases.'),
  lc('linked-list-cycle','Linked List Cycle','Easy','Two runners on a circular track, one faster. What happens?'),
  lc('invert-binary-tree','Invert Binary Tree','Easy','Do one node\'s work, then trust the function for the rest.'),
  lc('maximum-depth-of-binary-tree','Maximum Depth of Binary Tree','Easy','If both children told you their depth, what is yours?'),
  lc('binary-tree-level-order-traversal','Binary Tree Level Order Traversal','Medium','How many nodes are in the queue when a new level starts?'),
  lc('validate-binary-search-tree','Validate Binary Search Tree','Medium','Checking the parent isn\'t enough. What range is each node allowed?'),
  lc('lowest-common-ancestor-of-a-binary-search-tree','Lowest Common Ancestor of a Binary Search Tree','Medium','Walk down from the root. Where do the two paths part?')],
  proof:'Two medium problems on this topic that you\'ve never seen, 25 minutes each, solved without hints.', ask:drill('linked lists and trees')},
 {t:'Heaps and graphs', boss:'The Cycle', taunt:'Has been following itself for years.', h:9, why:'Grids, maps and dependencies are all graphs underneath.', hits:DHITS, s:[
  lc('kth-largest-element-in-a-stream','Kth Largest Element in a Stream','Easy','You only ever need to keep k numbers. Which one do you throw out?'),
  lc('kth-largest-element-in-an-array','Kth Largest Element in an Array','Medium','Same idea as the last one, all at once.'),
  lc('number-of-islands','Number of Islands','Medium','When you find land, sink the whole island before moving on.'),
  lc('rotting-oranges','Rotting Oranges','Medium','Every rotten orange spreads at the same time. Start from all of them.'),
  lc('clone-graph','Clone Graph','Medium','How will you know you have already copied a node?'),
  lc('course-schedule','Course Schedule','Medium','When is it impossible to finish? Look for a loop.')],
  proof:'Two medium problems on this topic that you\'ve never seen, 25 minutes each, solved without hints.', ask:drill('heaps and graphs')},
 {t:'Backtracking and dynamic programming', boss:'The Recursion', taunt:'Open it up. There\'s another one inside.', h:11, why:'The part most people dread. Go slowly, and draw the choices.', hits:DHITS, s:[
  lc('subsets','Subsets','Medium','Each item is either in or out. Draw that as a tree.'),
  lc('combination-sum','Combination Sum','Medium','Same tree, but you may pick the same item again.'),
  lc('word-search','Word Search','Medium','Mark the square, explore, then unmark it on the way back.'),
  lc('climbing-stairs','Climbing Stairs','Easy','Where could you have been one move ago?'),
  lc('house-robber','House Robber','Medium','At each house: take it, or skip it. What do you need to remember?'),
  lc('coin-change','Coin Change','Medium','If the last coin was a 5, what smaller amount is left to solve?'),
  lc('longest-increasing-subsequence','Longest Increasing Subsequence','Medium','What is the best run that ends exactly here?')],
  proof:'Two medium problems on this topic that you\'ve never seen, 25 minutes each, solved without hints.', ask:drill('backtracking and dynamic programming')},
 {t:'Codeforces, when you want a harder game', boss:'The Judge', taunt:'Wrong answer on test 2.', side:true, h:45, why:'Trains observation and speed. Optional, and best after phase 3.', hits:['Ten 800-rated solved unaided','One contest finished','One upsolved after a contest'], s:[
  ['cf-first','Get one solution accepted','A famous easy one, to learn how input, output and submitting work here.','https://codeforces.com/problemset/problem/4/A','Codeforces 4A, Watermelon'],
  ['cf-800','Do the 800 set from CP-31','31 problems at each rating. Give each one 45 minutes before you read the solution. Move up when you solve about 7 in 10 alone.','https://www.tle-eliminators.com/cp-sheet','CP-31 sheet','https://codeforces.com/blog/entry/139079','the post explaining it'],
  ['cf-1000','Then 900 and 1000','Mix the two, so you can\'t guess the difficulty.','https://www.tle-eliminators.com/cp-sheet','CP-31 sheet'],
  ['cf-contest','Enter one Division 4 or Division 3 contest','Your rank doesn\'t matter. Finish one more problem afterwards that you couldn\'t do in time.','https://codeforces.com/contests','Codeforces contests'],
  ['cf-1200','Work through 1100 and 1200','Plenty for sharp problem solving. Go further only if you enjoy it.','https://www.tle-eliminators.com/cp-sheet','CP-31 sheet']],
  proof:'Ten problems rated 800 solved without help, one contest entered, and one problem you finished after the contest ended.',
  ask:'I am stuck on a Codeforces problem and will paste it. Ask what I noticed in the examples first. Then give me one small observation at a time, not the solution.'}
)
const DSEASONS = [
  {t: 'Learn the patterns', p: [8, 9, 10], d: 'One topic at a time, so you start to recognise what a problem is asking for.'},
  {t: 'Trees, graphs and hard choices', p: [11, 12, 13], d: 'Recursion does the heavy lifting here. Trust it.'},
  {t: 'Extra levels', p: [14], d: 'A side quest. Skip it, or dip in on a free weekend.'}
]
// To add a track: push its phases to P, then describe it here. `first` is the number its first phase shows.
const TRACKS = [
  {id: 'llm', name: 'LLM engineering', first: 0, seasons: SEASONS, blurb: 'From using models to building them. Make each idea yourself, then prove it on your own Raspberry Pi.'},
  {id: 'dsa', name: 'DSA', first: 1, seasons: DSEASONS, blurb: 'Forty-three problems, one pattern at a time. Try for 25 minutes, read the answer, then solve it again days later.'}
]
