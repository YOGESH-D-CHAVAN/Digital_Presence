export interface PortfolioData {
  hero: {
    greeting: string;
    name: string;
    description: string;
    consultingText: string;
    subtext: string;
    badgeValue: string;
    badgeLabel: string;
    heroImageUrl?: string;
  };
  about: {
    title: string;
    subtitle: string;
    description: string;
    signatureName: string;
    cvUrl: string;
    socials: {
      twitter: string;
      instagram: string;
      facebook: string;
    };
    attributes: Array<{
      label: string;
      value: string;
      isPill: boolean;
    }>;
    metrics: Array<{
      percentage: number;
      label: string;
    }>;
  };
}

export const initialPortfolioData: PortfolioData = {
  hero: {
    greeting: "HELLO || AM",
    name: "Mr. Rushikesh Bhalerao",
    description:
      "Training & Placement Officer empowering students with industry readiness, career mentorship, and premier campus placement opportunities.",
    consultingText: "CAREER RESOURCES",
    subtext: "Training & Placement Officer",
    badgeValue: "10K",
    badgeLabel: "Students Mentored & Placed",
    heroImageUrl: "/images/hero-portrait-circle.png",
  },
  about: {
    title: "About Me",
    subtitle: "Training & Placement Officer • Industry-Academia Mentor",
    description:
      "Dedicated Training and Placement Officer bridging the gap between college talent and leading global industries. Focused on holistic student growth through aptitude training, technical workshops, mock interviews, and strong corporate partnerships.",
    signatureName: "Rushikesh Bhalerao",
    cvUrl: "#",
    socials: {
      twitter: "https://twitter.com",
      instagram: "https://instagram.com",
      facebook: "https://facebook.com",
    },
    attributes: [
      { label: "Designation:", value: "Training & Placement Officer", isPill: true },
      { label: "Department:", value: "Training & Placement Cell", isPill: false },
      { label: "Location:", value: "Maharashtra, India", isPill: true },
      { label: "E-mail:", value: "rushikesh.bhalerao@college.edu", isPill: false },
      { label: "Phone:", value: "+91 98765 43210", isPill: true },
      { label: "Mentoring:", value: "Available for Students", isPill: false },
    ],
    metrics: [
      { percentage: 95, label: "Placement Support" },
      { percentage: 88, label: "Corporate Tie-ups" },
      { percentage: 92, label: "Aptitude & Skills" },
      { percentage: 85, label: "Mock Interviews" },
    ],
  },
};
