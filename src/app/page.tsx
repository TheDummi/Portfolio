/** @format */

import InteractiveHero from '@/components/InteractiveHero';
import SelectedWork from '@/components/SelectedWork';
import SkillsSection from '@/components/SkillsSection';

export default function Home() {
	return (
		<>
			<InteractiveHero />

			<SelectedWork />

			<SkillsSection />
		</>
	);
}
