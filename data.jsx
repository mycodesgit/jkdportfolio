// ============================================================
//  EDIT THIS FILE to put in your own details.
//  Everything shown on the portfolio comes from this object.
//  Source: Resume(joshuakyledalmacio)Programmer.pdf
// ============================================================

window.PROFILE = {
	name: "Joshua Kyle L. Dalmacio",
	initials: "JD",
	title: "Web Developer & System Administrator",
	degree: "Bachelor of Science in Information Technology",
	photo: "profile.jpg",
	// The CV shown by "Download CV" (previewed first, then downloaded under resumeName)
	resume: "Resume.pdf",
	resumeName: "Joshua-Kyle-Dalmacio-Resume.pdf",
	// Where your face is in the photo (0–1 from the left / top), so every crop keeps it centred
	photoFocus: { x: 0.68, y: 0.34 },

	// The hero types these out one after another. Add more phrases to cycle, e.g. "Laravel Developer"
	roles: ["Web Developer", "System Administrator"],

	// Shown on the hanging ID card
	cardOrg: "Central Philippines State University · MIS Office",

	// Shown in the green badge at the top. Set to "" to hide it.
	availability: "Open to IT opportunities",

	// Short description under the name in the hero
	tagline:
		"IT professional with 7+ years at a university MIS office, building web systems with Laravel and PHP " +
		"and keeping servers, networks and computers running smoothly.",

	contact: {
		email: "joshuakyledalmacio@gmail.com",
		phone: "",
		location: "",
		website: "",
		github: "",   // e.g. "https://github.com/your-username"
		linkedin: "", // e.g. "https://www.linkedin.com/in/your-username"
	},

	// Career objective (About section)
	summary:
		"Experienced IT professional with over 7 years in web development and system administration at a " +
		"university MIS office. Skilled in Laravel, PHP, server setup and configuration, network troubleshooting, " +
		"and computer repair. I am seeking an IT role where I can apply my expertise in both Laravel development " +
		"and system administration to ensure secure, reliable, and efficient operations while continuing to grow " +
		"my knowledge in information technology.",

	stats: [
		{ value: 7, suffix: "+", label: "Years in IT" },
		{ value: 3, suffix: "", label: "Areas of expertise" },
		{ value: 7, suffix: "", label: "Core technologies" },
		{ value: 4, suffix: "", label: "Languages spoken" },
	],

	// "What I do" cards. `tech` names must match items in `techStack` below (their logos are reused).
	services: [
		{
			icon: "code",
			name: "Web Development",
			description: "Building and maintaining web applications with Laravel, Livewire, PHP and Node.js on MySQL/MariaDB, with responsive front-ends in Blade, HTML, CSS, Bootstrap, Tailwind CSS and JavaScript.",
			tech: [
				"HTML5", "CSS3", "JavaScript", "Bootstrap", "Tailwind CSS", "Blade",
				"PHP", "Laravel", "Livewire", "Node.js", "MySQL", "MariaDB",
				"VS Code", "Git", "GitHub", "Composer", "Postman",
			],
		},
		{
			icon: "server",
			name: "System Administration",
			description: "Setting up and configuring servers, and keeping systems secure, reliable and running efficiently.",
			tech: ["Linux", "Windows Server", "Apache", "Server Setup", "PuTTY", "MySQL", "MariaDB"],
		},
		{
			icon: "wrench",
			name: "Technical Support",
			description: "Network troubleshooting, plus computer repair and troubleshooting for offices across the university.",
			tech: ["Networking", "Computer Repair", "Linux", "Windows Server"],
		},
	],

	// Tech Stack section. `logo` is a devicon.dev path; `icon` uses a built-in icon instead.
	// `invertDark: true` flips black logos (like GitHub) to white in dark mode.
	techStack: [
		{
			group: "Frontend",
			description: "Responsive, accessible interfaces",
			items: [
				{ name: "HTML5", logo: "html5/html5-original" },
				{ name: "CSS3", logo: "css3/css3-original" },
				{ name: "JavaScript", logo: "javascript/javascript-original" },
				{ name: "Bootstrap", logo: "bootstrap/bootstrap-original" },
				{ name: "Tailwind CSS", logo: "tailwindcss/tailwindcss-original" },
				{ name: "Blade", icon: "braces" },
			],
		},
		{
			group: "Backend",
			description: "Web systems, APIs and databases",
			items: [
				{ name: "PHP", logo: "php/php-original" },
				{ name: "Laravel", logo: "laravel/laravel-original" },
				{ name: "Livewire", logo: "livewire/livewire-original" },
				{ name: "Node.js", logo: "nodejs/nodejs-original" },
				{ name: "MySQL", logo: "mysql/mysql-original" },
				{ name: "MariaDB", logo: "mariadb/mariadb-original", invertDark: true },
			],
		},
		{
			group: "Developer Tools",
			description: "Everyday tools for writing and shipping code",
			items: [
				{ name: "VS Code", logo: "vscode/vscode-original" },
				{ name: "Git", logo: "git/git-original" },
				{ name: "GitHub", logo: "github/github-original", invertDark: true },
				{ name: "Composer", logo: "composer/composer-original" },
				{ name: "Postman", logo: "postman/postman-original" },
				{ name: "PuTTY", logo: "putty/putty-original" },
			],
		},
		{
			group: "Systems & Support",
			description: "Servers, networks and hardware",
			items: [
				{ name: "Linux", logo: "linux/linux-original" },
				{ name: "Windows Server", logo: "windows11/windows11-original" },
				{ name: "Apache", logo: "apache/apache-original" },
				{ name: "Server Setup", icon: "server" },
				{ name: "Networking", icon: "network" },
				{ name: "Computer Repair", icon: "wrench" },
			],
		},
	],

	personalSkills: [
		"Understands English",
		"High level of maturity and sense of responsibility",
		"Sound time management skills",
		"Highly resourceful, objective and reliable",
		"Able to work in a team-driven environment",
	],

	// Logos in the scrolling strip under the hero (devicon.dev has most technologies)
	logos: [
		["HTML5", "html5/html5-original"],
		["CSS3", "css3/css3-original"],
		["Bootstrap", "bootstrap/bootstrap-original"],
		["Tailwind CSS", "tailwindcss/tailwindcss-original"],
		["JavaScript", "javascript/javascript-original"],
		["PHP", "php/php-original"],
		["Laravel", "laravel/laravel-original"],
		["Livewire", "livewire/livewire-original"],
		["Node.js", "nodejs/nodejs-original"],
		["MySQL", "mysql/mysql-original"],
		["MariaDB", "mariadb/mariadb-original"],
	].map(([name, path]) => ({ name, image: `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${path}.svg` })),

	experience: [
		{
			role: "Web Developer & System Administrator",
			org: "Central Philippines State University — MIS Office",
			period: "July 2018 — Present",
			location: "Kabankalan City",
			points: [
				"Develop and maintain web systems for the university using PHP, the Laravel framework and MySQL.",
				"Handle server setup and configuration.",
				"Provide technical support: network troubleshooting and computer repair/troubleshooting.",
				"Work on a wide range of tasks assigned by the office.",
			],
		},
	],

	education: [
		{
			degree: "Bachelor of Science in Information Technology",
			school: "Iloilo Science and Technology University",
			period: "2014 — 2018",
			details: "Burgos Street, La Paz, Iloilo City",
		},
		{
			degree: "Secondary Education",
			school: "Florentino Galang Sr. National High School Camingawan Ext.",
			period: "2010 — 2014",
			details: "Brgy. Camingawan, Kabankalan City, Negros Occidental",
		},
		{
			degree: "Elementary Education",
			school: "Noac Elementary School",
			period: "2005 — 2010",
			details: "Brgy. Camingawan, Kabankalan City, Negros Occidental",
		},
	],

	certifications: [],
};
