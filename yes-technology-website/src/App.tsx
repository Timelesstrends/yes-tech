import { useEffect, useState, type FormEvent } from 'react'
import { CinematicFooter } from '@/components/ui/motion-footer'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { ArrowRight, BookOpen, ChevronDown, Mail, Phone } from 'lucide-react'

const programmes = [
	{
		name: 'Automotive Motor Mechanic',
		category: 'Occupational and artisan development',
		accredited: true,
		description:
			'Service, diagnose and repair the systems of light vehicles through workshop and workplace learning.',
		nqf: '4',
		credits: '540',
		accreditation: '07-QCTO/SDP120126090754',
		saqa: '97990',
		outcomes: [
			'Maintain engines and vehicle systems',
			'Diagnose faults and carry out repairs',
			'Use workshop tools safely',
			'Work to technical specifications',
		],
	},
	{
		name: 'Diesel Mechanic',
		category: 'Occupational and artisan development',
		accredited: true,
		description:
			'Service, diagnose and repair diesel engines and diesel-powered vehicles and equipment.',
		nqf: '4',
		credits: '544',
		accreditation: '07-QCTO/SDP100626135512',
		saqa: '117237',
		outcomes: [
			'Maintain diesel engines and systems',
			'Diagnose faults and carry out repairs',
			'Use workshop tools safely',
			'Read technical information',
		],
	},
	{
		name: 'Renewable Energy Workshop Assistant',
		category: 'Occupational and artisan development',
		accredited: true,
		description:
			'Assist in workshops that prepare and service renewable energy equipment.',
		nqf: '4',
		credits: '24',
		accreditation: '07-QCTO/SDP010426090732',
		saqa: 'SP-210602',
		outcomes: [
			'Handle renewable-energy components safely',
			'Use basic workshop equipment',
			'Follow workplace procedures',
			'Support practical installation tasks',
		],
	},
	{
		name: 'Lift Mechanics',
		category: 'Occupational and artisan development',
		description: 'Practical training in lift operation, inspection and safe maintenance.',
		outcomes: [
			'Explain lift system operation',
			'Complete basic inspections',
			'Carry out maintenance tasks',
			'Follow lift safety procedures',
		],
	},
	{
		name: 'Basic Electrical Installation',
		category: 'Occupational and artisan development',
		description:
			'An introduction to wiring and electrical installation for homes and small buildings.',
		outcomes: [
			'Read basic circuit diagrams',
			'Install simple wiring',
			'Test basic circuits',
			'Work safely around electricity',
		],
	},
	{
		name: 'Wheel Balancing and Alignment',
		category: 'Occupational and artisan development',
		description: 'Train on wheel balancing and vehicle alignment to specification.',
		outcomes: [
			'Check tyres and suspension',
			'Operate alignment equipment',
			'Record readings',
			'Correct basic faults',
		],
	},
	{
		name: 'Computer Technician',
		category: 'Occupational and artisan development',
		description:
			'Hands-on computer hardware, software and troubleshooting training.',
		outcomes: [
			'Assemble computer hardware',
			'Install operating systems',
			'Configure common software',
			'Troubleshoot faults',
		],
	},
	{
		name: 'Basic Welding',
		category: 'Construction and infrastructure',
		description: 'Introductory training in joining and cutting metal safely.',
		outcomes: [
			'Set up welding equipment',
			'Complete basic weld joints',
			'Use oxy-fuel cutting',
			'Follow workshop safety',
		],
	},
	{
		name: 'Drywalling',
		category: 'Construction and infrastructure',
		description: 'Build and finish partition walls and ceilings using board systems.',
		outcomes: [
			'Set out framing',
			'Fix and finish boards',
			'Finish joints',
			'Work safely at height',
		],
	},
	{
		name: 'Tiling',
		category: 'Construction and infrastructure',
		description: 'Prepare surfaces and lay floor and wall tiles.',
		outcomes: [
			'Prepare surfaces',
			'Set out tiles',
			'Lay and align tiles',
			'Grout and finish',
		],
	},
	{
		name: 'Plastering and Painting',
		category: 'Construction and infrastructure',
		description: 'Prepare, plaster and paint walls and surfaces.',
		outcomes: [
			'Prepare surfaces',
			'Apply plaster',
			'Create smooth finishes',
			'Paint safely',
		],
	},
	{
		name: 'Basic Plumbing',
		category: 'Construction and infrastructure',
		description: 'An introduction to household pipework, fixtures and leak repair.',
		outcomes: [
			'Cut and join pipework',
			'Fit fixtures',
			'Locate leaks',
			'Perform basic repairs',
		],
	},
	{
		name: 'Work in a Team',
		category: 'Employability and enterprise',
		description: 'Build communication and cooperation skills for the workplace.',
		outcomes: [
			'Communicate clearly',
			'Share responsibility',
			'Resolve disagreements',
			'Contribute to team results',
		],
	},
	{
		name: 'Critical Thinking and Problem Solving',
		category: 'Employability and enterprise',
		description: 'Analyse problems and choose effective solutions.',
		outcomes: [
			'Break down problems',
			'Compare options',
			'Make decisions',
			'Review outcomes',
		],
	},
	{
		name: 'Component Assembling Skills',
		category: 'Employability and enterprise',
		description: 'Practical assembly of mechanical, electrical and electronic components.',
		outcomes: [
			'Follow drawings',
			'Assemble components',
			'Use hand tools',
			'Check work quality',
		],
	},
	{
		name: 'Understanding Your Role in a Business',
		category: 'Employability and enterprise',
		description: 'Understand business operations and workplace responsibilities.',
		outcomes: [
			'Explain business operations',
			'Identify roles',
			'Understand responsibilities',
			'Show professional conduct',
		],
	},
	{
		name: 'Basic End User Computing',
		category: 'Employability and enterprise',
		description: 'Build confidence using everyday computer tools and the internet.',
		outcomes: [
			'Use a computer',
			'Create documents',
			'Use spreadsheets',
			'Use email safely',
		],
	},
	{
		name: 'SHEQ',
		category: 'Safety, health and compliance',
		description: 'Safety, health, environment and quality essentials for the workplace.',
		outcomes: [
			'Identify hazards',
			'Apply safe practices',
			'Understand quality duties',
			'Recognise environmental responsibilities',
		],
	},
	{
		name: 'Fire Fighting Techniques',
		category: 'Safety, health and compliance',
		description: 'Prevent and respond appropriately to workplace fires.',
		outcomes: [
			'Recognise fire risks',
			'Use extinguishers',
			'Follow evacuation steps',
			'Report incidents',
		],
	},
	{
		name: 'First Aid Levels I, II and III',
		category: 'Safety, health and compliance',
		description: 'First aid and basic life-support training at Levels I, II and III.',
		outcomes: [
			'Assess emergencies',
			'Give basic life support',
			'Treat common injuries',
			'Call for emergency assistance',
		],
	},
	{
		name: 'Electric Vehicle (EV) Technology',
		category: 'Future-focused skills',
		description: 'An introduction to EV systems and high-voltage safety.',
		outcomes: [
			'Describe EV operation',
			'Identify EV components',
			'Follow high-voltage rules',
			'Recognise basic faults',
		],
	},
	{
		name: 'Advanced Renewable Energy Systems',
		category: 'Future-focused skills',
		description:
			'Explore complete renewable energy systems and safe working practices.',
		outcomes: [
			'Describe system components',
			'Understand system layouts',
			'Apply safe practices',
			'Identify performance issues',
		],
	},
	{
		name: 'Industrial Automation and PLC Training',
		category: 'Future-focused skills',
		description: 'Introduction to industrial control systems and PLC programming.',
		outcomes: [
			'Read control diagrams',
			'Understand PLC concepts',
			'Write basic programs',
			'Test simple control sequences',
		],
	},
	{
		name: 'Green Technology Skills',
		category: 'Future-focused skills',
		description: 'Skills for green technologies and resource-efficient work.',
		outcomes: [
			'Identify green technologies',
			'Improve resource efficiency',
			'Recognise opportunities',
			'Apply environmental practices',
		],
	},
]

function PageHeader({
	eyebrow,
	title,
	text,
	image,
}: {
	eyebrow?: string
	title: string
	text?: string
	image?: string
}) {
	return (
		<header className="border-b border-slate-200 bg-[#eef1f3]">
			<div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-12 md:grid-cols-[1fr_420px] md:px-8 md:py-16">
				<div>
					{eyebrow && (
						<p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#12414b]">
							{eyebrow}
						</p>
					)}
					<h1 className="text-4xl font-black leading-tight tracking-tight text-[#14262e] md:text-6xl">
						{title}
					</h1>
					{text && (
						<p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
							{text}
						</p>
					)}
				</div>
				{image && (
					<img
						src={image}
						alt={`${title} illustration`}
						className="aspect-16/10 w-full rounded-2xl border border-slate-200 object-cover shadow-xl"
						onError={(event) => {
							event.currentTarget.style.display = 'none'
						}}
					/>
				)}
			</div>
		</header>
	)
}

function Card({
	title,
	text,
	link,
	linkText,
}: {
	title: string
	text: string
	link: string
	linkText: string
}) {
	return (
		<a
			href={`#${link}`}
			className="group flex min-h-56 flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
		>
			<h2 className="text-2xl font-black text-[#14262e]">{title}</h2>
			<p className="mt-4 leading-7 text-slate-600">{text}</p>
			<span className="mt-auto pt-6 font-bold text-[#12414b] group-hover:text-[#9b7900]">
				{linkText}{' '}
				<ArrowRight className="inline h-4 w-4" />
			</span>
		</a>
	)
}

function HomePage() {
	return (
		<>
			<PageHeader
				eyebrow="Established in 2010"
				title="Empowering people through skills, technology and industry"
				text="YES Technology & Services connects technical education, practical industry experience and real economic opportunities in South Africa."
				image="/images/IMG_20261030_102459.jpg"
			/>
			<section className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
				<div className="grid gap-5 md:grid-cols-3">
					<Card
						title="YES Technology College"
						text="Occupational training, practical workshops and workplace-based learning."
						link="college"
						linkText="Explore programmes"
					/>
					<Card
						title="Automotive Workshop"
						text="Minor and major servicing, diagnostics, mechanical repairs and inspections."
						link="workshop"
						linkText="View workshop services"
					/>
					<Card
						title="Engineering Services"
						text="Fabrication initiatives, industrial collaboration and technical project capability."
						link="engineering"
						linkText="Explore engineering"
					/>
				</div>
				<div className="mt-12 rounded-3xl bg-[#12414b] p-8 text-white md:p-12">
					<p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
						Training track record
					</p>
					<div className="mt-6 grid gap-6 md:grid-cols-3">
						<div>
							<strong className="text-4xl">300+</strong>
							<p className="mt-2 text-white/70">Learners trained</p>
						</div>
						<div>
							<strong className="text-4xl">90%+</strong>
							<p className="mt-2 text-white/70">Programme completion</p>
						</div>
						<div>
							<strong className="text-4xl">15+</strong>
							<p className="mt-2 text-white/70">Small businesses supported</p>
						</div>
					</div>
				</div>
			</section>
		</>
	)
}

function AboutPage() {
	return (
		<>
			<PageHeader
				eyebrow="About us"
				title="Skills, technology and industry under one organisation"
				text="Established in Durban in 2010 and expanded into Gauteng, YES Technology & Services brings education and technical capability together."
				image="/images/IMG_20261030_102047.jpg"
			/>
			<section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
				<div className="grid gap-8 md:grid-cols-[2fr_1fr]">
					<div>
						<h2 className="text-3xl font-black">Who we are</h2>
						<p className="mt-5 leading-8 text-slate-600">
							We bring technical education, practical industry experience,
							entrepreneurship and productive partnerships together to support
							meaningful economic development.
						</p>
						<h2 className="mt-10 text-3xl font-black">Our vision</h2>
						<p className="mt-4 leading-8 text-slate-600">
							To become a recognised leader in technical education, engineering
							services and industry-driven skills development in Southern Africa.
						</p>
						<h2 className="mt-10 text-3xl font-black">Our mission</h2>
						<p className="mt-4 leading-8 text-slate-600">
							To empower individuals, industries and communities through quality
							occupational training, professional technical services, innovative
							partnerships and practical employment pathways.
						</p>
					</div>
					<aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
						<h3 className="text-xl font-black">At a glance</h3>
						<dl className="mt-5 space-y-4 text-sm">
							<div>
								<dt className="font-bold">Established</dt>
								<dd className="text-slate-600">2010, Durban</dd>
							</div>
							<div>
								<dt className="font-bold">Expanded to</dt>
								<dd className="text-slate-600">Gauteng</dd>
							</div>
							<div>
								<dt className="font-bold">Organisation</dt>
								<dd className="text-slate-600">YES Technology & Services (Pty) Ltd</dd>
							</div>
						</dl>
					</aside>
				</div>
			</section>
		</>
	)
}

function CollegePage() {
	const categories = [...new Set(programmes.map((p) => p.category))]
	return (
		<>
			<PageHeader
				eyebrow="YES Technology College"
				title="Training for practical careers"
				text="Education and skills development combining classroom theory, practical workshops, workplace learning and occupational assessment."
				image="/images/IMG_20261030_102459.jpg"
			/>
			<section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
				<div className="mb-8 grid gap-4 md:grid-cols-3">
					<div className="rounded-2xl border border-slate-200 bg-white p-5">
						<BookOpen className="h-6 w-6 text-[#12414b]" />
						<strong className="mt-3 block">Practical learning</strong>
						<p className="mt-1 text-sm text-slate-600">
							Workshop and workplace-based experience.
						</p>
					</div>
					<div className="rounded-2xl border border-slate-200 bg-white p-5">
						<strong className="text-2xl text-[#12414b]">QCTO</strong>
						<p className="mt-2 text-sm text-slate-600">
							Accredited occupational programmes.
						</p>
					</div>
					<div className="rounded-2xl border border-slate-200 bg-white p-5">
						<strong className="text-2xl text-[#12414b]">Admissions</strong>
						<p className="mt-2 text-sm text-slate-600">
							Ask for current fees, dates and entry requirements.
						</p>
					</div>
				</div>
				{categories.map((category) => (
					<div key={category} className="mb-8">
						<h2 className="mb-3 text-2xl font-black text-[#14262e]">
							{category}
						</h2>
						<div className="space-y-3">
							{programmes
								.filter((p) => p.category === category)
								.map((programme) => (
									<details
										key={programme.name}
										className="group rounded-xl border border-slate-200 bg-white shadow-sm open:border-[#12414b] open:shadow-md"
									>
										<summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold">
											<span>{programme.name}</span>
											<span className="flex items-center gap-3">
												{programme.accredited && (
													<span className="rounded-full bg-amber-400 px-2.5 py-1 text-[11px] text-[#1c1500]">
														QCTO accredited
													</span>
												)}
												<ChevronDown className="h-5 w-5 transition group-open:rotate-180" />
											</span>
										</summary>
										<div className="border-t border-slate-200 px-5 py-5">
											<p className="text-slate-600">
												{programme.description}
											</p>
											{programme.accredited && (
												<dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
													<div className="rounded-lg bg-slate-50 p-3">
														<dt className="text-xs font-bold uppercase text-slate-500">
															NQF level
														</dt>
														<dd className="mt-1 font-bold">
															{programme.nqf}
														</dd>
													</div>
													<div className="rounded-lg bg-slate-50 p-3">
														<dt className="text-xs font-bold uppercase text-slate-500">
															Credits
														</dt>
														<dd className="mt-1 font-bold">
															{programme.credits}
														</dd>
													</div>
													<div className="rounded-lg bg-slate-50 p-3">
														<dt className="text-xs font-bold uppercase text-slate-500">
															Accreditation
														</dt>
														<dd className="mt-1 font-bold">
															{programme.accreditation}
														</dd>
													</div>
													<div className="rounded-lg bg-slate-50 p-3">
														<dt className="text-xs font-bold uppercase text-slate-500">
															SAQA ID
														</dt>
														<dd className="mt-1 font-bold">
															{programme.saqa}
														</dd>
													</div>
												</dl>
											)}
											<h3 className="mt-5 font-black">
												What you will learn
											</h3>
											<ul className="mt-2 grid gap-2 text-slate-600 sm:grid-cols-2">
												{programme.outcomes.map((outcome) => (
													<li key={outcome}>• {outcome}</li>
												))}
											</ul>
											<a
												href="#contact"
												className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#12414b] px-5 py-3 font-bold text-white"
											>
												Enquire about this programme{' '}
												<ArrowRight className="h-4 w-4" />
											</a>
										</div>
									</details>
								))}
						</div>
					</div>
				))}
			</section>
		</>
	)
}

function WorkshopPage() {
	return (
		<>
			<PageHeader
				eyebrow="Strategic partnership"
				title="Automotive Workshop"
				text="Hlanganani Automotive & YES Technology Services provides practical vehicle services and workplace learning."
				image="/images/IMG_20261030_103705.jpg"
			/>
			<section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
				<div className="grid gap-8 md:grid-cols-[2fr_1fr]">
					<div>
						<h2 className="text-3xl font-black">Services</h2>
						<ul className="mt-5 grid gap-3 sm:grid-cols-2">
							{[
								'Minor and major servicing',
								'Diagnostics and fault-finding',
								'Mechanical repairs and maintenance',
								'Inspections and troubleshooting',
							].map((s) => (
								<li
									key={s}
									className="rounded-xl border border-slate-200 bg-white p-4 font-semibold"
								>
									✓ {s}
								</li>
							))}
						</ul>
						<p className="mt-6 leading-8 text-slate-600">
							The workshop also supports workplace learning and mentorship linked
							to the College’s training.
						</p>
						<div className="mt-6 flex flex-wrap gap-3">
							<a
								href="tel:+27118682008"
								className="rounded-lg bg-[#12414b] px-5 py-3 font-bold text-white"
							>
								Call 011 868 2008
							</a>
							<a
								href="mailto:info@yestechnology.co.za"
								className="rounded-lg bg-amber-400 px-5 py-3 font-bold text-[#1c1500]"
							>
								Email the workshop
							</a>
						</div>
					</div>
					<aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
						<h3 className="font-black">Workshop address</h3>
						<address className="mt-4 not-italic leading-7 text-slate-600">
							18 Tarry Street
							<br />
							Alrode South, Alberton
							<br />
							1450
						</address>
					</aside>
				</div>
			</section>
		</>
	)
}

function EngineeringPage() {
	return (
		<>
			<PageHeader
				eyebrow="Engineering & industrial services"
				title="Technical capability for industry"
				text="Fabrication, engineering collaboration and industrial initiatives that extend YES Technology’s practical skills into the workplace."
				image="/images/IMG_20261030_112700.jpg"
			/>
			<section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
				<div className="grid gap-5 md:grid-cols-2">
					{[
						'Transformer fabrication initiatives',
						'Engineering collaboration with industry partners',
						'Industrial component manufacturing opportunities',
						'Related technical projects',
					].map((item) => (
						<div
							key={item}
							className="rounded-2xl border border-slate-200 bg-white p-6"
						>
							<h2 className="font-black">{item}</h2>
						</div>
					))}
				</div>
				<div className="mt-8 rounded-2xl bg-slate-900 p-7 text-white">
					<h2 className="text-2xl font-black">Discuss a project</h2>
					<p className="mt-3 text-white/70">
						Contact us for current project capacity and development opportunities.
					</p>
					<a
						href="#contact"
						className="mt-5 inline-block rounded-lg bg-amber-400 px-5 py-3 font-bold text-[#1c1500]"
					>
						Enquire now
					</a>
				</div>
			</section>
		</>
	)
}

function AccreditationPage() {
	const certificates = [
		['Automotive Motor Mechanic', '/accreditation/Automotive Motor Mechanic.jpeg'],
		['Diesel Mechanic', '/accreditation/DieselMechanic.jpeg'],
		[
			'Renewable Energy Workshop Assistant',
			'/accreditation/renewable energy workshop.jpeg',
		],
	]
	return (
		<>
			<PageHeader
				eyebrow="Accreditation & quality assurance"
				title="Accreditation at YES Technology College"
				text="The College is a fully accredited Skills Development Provider. The accreditation belongs to the College and not the automotive workshop."
				image="/images/IMG_20261030_112651.jpg"
			/>
			<section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
				<div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
					<table className="w-full text-left">
						<thead className="bg-slate-50">
							<tr>
								<th className="p-4">Programme</th>
								<th className="p-4">Accreditation</th>
								<th className="p-4">SAQA ID</th>
								<th className="p-4">NQF</th>
								<th className="p-4">Credits</th>
							</tr>
						</thead>
						<tbody>
							{programmes
								.filter((p) => p.accredited)
								.map((p) => (
									<tr
										key={p.name}
										className="border-t border-slate-200"
									>
										<th className="p-4">{p.name}</th>
										<td className="p-4">{p.accreditation}</td>
										<td className="p-4">{p.saqa}</td>
										<td className="p-4">{p.nqf}</td>
										<td className="p-4">{p.credits}</td>
									</tr>
								))}
						</tbody>
					</table>
				</div>
				<h2 className="mt-10 text-3xl font-black">Accreditation certificates</h2>
				<div className="mt-5 grid gap-5 md:grid-cols-3">
					{certificates.map(([name, src]) => (
						<a
							key={name}
							href={src}
							target="_blank"
							rel="noreferrer"
							className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
						>
							<img
								src={src}
								alt={`${name} certificate`}
								className="h-72 w-full object-contain p-3"
							/>
							<span className="block border-t border-slate-200 p-4 font-bold">
								{name}
							</span>
						</a>
					))}
				</div>
			</section>
		</>
	)
}

function GalleryPage() {
	const shown = [
		'/images/IMG_20261030_101849.jpg',
		'/images/IMG_20261030_102047.jpg',
		'/images/IMG_20261030_102459.jpg',
		'/images/IMG_20261030_102827.jpg',
		'/images/IMG_20261030_102842.jpg',
		'/images/IMG_20261030_103045.jpg',
		'/images/IMG_20261030_103705.jpg',
		'/images/IMG_20261030_103710(1).jpg',
		'/images/IMG_20261030_103710.jpg',
		'/images/IMG_20261030_111842.jpg',
		'/images/IMG_20261030_111935.jpg',
		'/images/IMG_20261030_111937.jpg',
		'/images/IMG_20261030_112000.jpg',
		'/images/IMG_20261030_112203.jpg',
		'/images/IMG_20261030_112209.jpg',
		'/images/IMG_20261030_112412.jpg',
		'/images/IMG_20261030_112651.jpg',
		'/images/IMG_20261030_112700.jpg',
		'/images/IMG_20261030_112710.jpg',
	]
	return (
		<>
			<PageHeader
				eyebrow="Gallery"
				title="Training and industry in action"
				text="Scenes from YES Technology College, practical workshops and industry collaboration."
			/>
			<section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{shown.map((src, i) => (
						<a
							key={src}
							href={src}
							target="_blank"
							rel="noreferrer"
							className="overflow-hidden rounded-xl border border-slate-200 bg-white"
						>
							<img
								src={src}
								alt={`YES Technology gallery ${i + 1}`}
								loading="lazy"
								className="aspect-4/3 w-full object-cover transition duration-300 hover:scale-[1.02]"
							/>
						</a>
					))}
				</div>
			</section>
		</>
	)
}

function PartnershipsPage() {
	return (
		<>
			<PageHeader
				eyebrow="Partnerships"
				title="Industry collaboration"
				text="We work with employers, funders, municipalities and training organisations to create practical pathways and workplace opportunities."
				image="/images/IMG_20261030_112710.jpg"
			/>
			<section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
				<div className="grid gap-6 md:grid-cols-2">
					<article className="rounded-2xl border border-slate-200 bg-white p-6">
						<h2 className="text-2xl font-black">
							Hlanganani Automotive &amp; YES Technology Services
						</h2>
						<p className="mt-4 leading-7 text-slate-600">
							A strategic automotive workshop partnership based on an MoU. It
							provides a practical workplace-learning environment.
						</p>
					</article>
					<article className="rounded-2xl border border-slate-200 bg-white p-6">
						<h2 className="text-2xl font-black">Makwakwa Artisans Training Center</h2>
						<p className="mt-4 leading-7 text-slate-600">
							A formal MoU providing access to specialised artisan facilities,
							welding and fabrication workshops and technical mentorship.
						</p>
					</article>
				</div>
				<h2 className="mt-10 text-3xl font-black">Projects delivered</h2>
				<ul className="mt-5 grid gap-3">
					{[
						'merSETA-funded Machine Operation and Assembly Skills Programme',
						'eThekwini Municipality electrical and electronic skills programme',
						'Women Empowerment and Enterprise Development Programme',
						'Mbizana Community Skills Development Programme',
					].map((p) => (
						<li
							key={p}
							className="rounded-xl border border-slate-200 bg-white p-4"
						>
							• {p}
						</li>
					))}
				</ul>
			</section>
		</>
	)
}

function ContactPage() {
	const [status, setStatus] = useState('')
	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const data = new FormData(event.currentTarget)
		const name = String(data.get('name') || '')
		const contact = String(data.get('contact') || '')
		const category = String(data.get('category') || '')
		const message = String(data.get('message') || '')
		if (!name || !contact || !category || !message) {
			setStatus('Please complete all required fields.')
			return
		}
		const subject = encodeURIComponent(`Website enquiry: ${category}`)
		const body = encodeURIComponent(
			`Name: ${name}\nContact: ${contact}\nCategory: ${category}\n\n${message}`
		)
		setStatus('Opening your email application…')
		window.location.href = `mailto:info@yestechnology.co.za?subject=${subject}&body=${body}`
	}
	return (
		<>
			<PageHeader
				eyebrow="Contact us"
				title="Let’s talk"
				text="Call, email or send an enquiry and we will point you to the right team."
				image="/images/IMG_20261030_111842.jpg"
			/>
			<section className="mx-auto max-w-6xl px-5 py-12 md:px-8">
				<div className="grid gap-6 md:grid-cols-3">
					<a
						href="tel:+27118682008"
						className="rounded-2xl border border-slate-200 bg-white p-6"
					>
						<Phone className="h-6 w-6 text-[#12414b]" />
						<h2 className="mt-3 font-black">Telephone</h2>
						<p className="mt-2 text-slate-600">011 868 2008</p>
					</a>
					<a
						href="mailto:info@yestechnology.co.za"
						className="rounded-2xl border border-slate-200 bg-white p-6"
					>
						<Mail className="h-6 w-6 text-[#12414b]" />
						<h2 className="mt-3 font-black">Email</h2>
						<p className="mt-2 text-slate-600">info@yestechnology.co.za</p>
					</a>
					<div className="rounded-2xl border border-slate-200 bg-white p-6">
						<h2 className="font-black">Workshop address</h2>
						<p className="mt-3 leading-7 text-slate-600">
							18 Tarry Street, Alrode South, Alberton, 1450
						</p>
					</div>
				</div>
				<form
					onSubmit={submit}
					className="mt-10 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 md:p-8"
				>
					<h2 className="text-2xl font-black">Send an enquiry</h2>
					<div className="mt-5 grid gap-4">
						<label className="grid gap-2 font-bold">
							Your name *
							<input
								name="name"
								required
								className="rounded-lg border border-slate-300 px-4 py-3 font-normal"
							/>
						</label>
						<label className="grid gap-2 font-bold">
							Email or phone *
							<input
								name="contact"
								required
								className="rounded-lg border border-slate-300 px-4 py-3 font-normal"
							/>
						</label>
						<label className="grid gap-2 font-bold">
							Enquiry category *
							<select
								name="category"
								required
								className="rounded-lg border border-slate-300 px-4 py-3 font-normal"
							>
								<option value="">Choose one</option>
								<option>YES Technology College</option>
								<option>Automotive Workshop</option>
								<option>Engineering Services</option>
								<option>Partnership or collaboration</option>
								<option>Something else</option>
							</select>
						</label>
						<label className="grid gap-2 font-bold">
							Message *
							<textarea
								name="message"
								required
								rows={6}
								className="rounded-lg border border-slate-300 px-4 py-3 font-normal"
							/>
						</label>
						<button
							type="submit"
							className="rounded-lg bg-[#12414b] px-5 py-3 font-bold text-white"
						>
							Send enquiry
						</button>
						{status && (
							<p role="status" className="font-semibold text-[#12414b]">
								{status}
							</p>
						)}
					</div>
				</form>
			</section>
		</>
	)
}

function PrivacyPage() {
	return (
		<>
			<PageHeader
				eyebrow="Privacy"
				title="Privacy notice"
				text="How YES Technology & Services handles enquiries submitted through this website."
			/>
			<section className="mx-auto max-w-3xl px-5 py-12 md:px-8">
				<h2 className="text-2xl font-black">What we collect</h2>
				<p className="mt-3 leading-8 text-slate-600">
					We process the name, contact details and message you submit when making
					an enquiry, and use them only to respond to your request.
				</p>
				<h2 className="mt-8 text-2xl font-black">Your rights</h2>
				<p className="mt-3 leading-8 text-slate-600">
					You may request access, correction or deletion of your enquiry details by
					emailing info@yestechnology.co.za.
				</p>
			</section>
		</>
	)
}

function FAQPage() {
	const faqs = [
		[
			'How do I apply?',
			'Contact admissions or use the enquiry form to ask for the current registration form and programme requirements.',
		],
		[
			'Which programmes are QCTO accredited?',
			'Automotive Motor Mechanic, Diesel Mechanic and Renewable Energy Workshop Assistant.',
		],
		[
			'What do programmes cost?',
			'Fees, duration and start dates vary. Admissions confirms current information for each programme.',
		],
		[
			'Do you guarantee employment?',
			'No. The College supports workplace learning and industry opportunities, but employment is not guaranteed.',
		],
	]
	return (
		<>
			<PageHeader
				eyebrow="FAQs"
				title="Frequently asked questions"
			/>
			<section className="mx-auto max-w-4xl px-5 py-12 md:px-8">
				{faqs.map(([q, a]) => (
					<details
						key={q}
						className="mb-3 rounded-xl border border-slate-200 bg-white px-5"
					>
						<summary className="cursor-pointer py-4 font-bold">{q}</summary>
						<p className="border-t border-slate-200 py-4 text-slate-600">
							{a}
						</p>
					</details>
				))}
			</section>
		</>
	)
}

function ApplyPage() {
	return (
		<>
			<PageHeader
				eyebrow="Admissions"
				title="Apply or enquire"
				text="Choose a programme and send your enquiry to admissions."
			/>
			<section className="mx-auto max-w-4xl px-5 py-12 md:px-8">
				<div className="grid gap-3 md:grid-cols-2">
					{programmes.map((p) => (
						<a
							key={p.name}
							href="#contact"
							className="rounded-xl border border-slate-200 bg-white p-4 font-bold hover:border-[#12414b]"
						>
							{p.name}
							{p.accredited && (
								<span className="ml-2 rounded-full bg-amber-400 px-2 py-1 text-[10px]">
									Accredited
								</span>
							)}
						</a>
					))}
				</div>
			</section>
		</>
	)
}

function App() {
	const [route, setRoute] = useState(() => window.location.hash.slice(1) || 'home')
	const [menuOpen, setMenuOpen] = useState(false)

	useEffect(() => {
		const change = () => {
			setRoute(window.location.hash.slice(1) || 'home')
			setMenuOpen(false)
			window.scrollTo({ top: 0 })
		}
		window.addEventListener('hashchange', change)
		return () => window.removeEventListener('hashchange', change)
	}, [])

	const known = [
		'home',
		'about',
		'college',
		'workshop',
		'engineering',
		'accreditation',
		'gallery',
		'partnerships',
		'contact',
		'privacy',
		'faq',
		'apply',
	]
	const isKnown = known.includes(route)

	const page = isKnown ? (
		route === 'home' ? (
			<HomePage />
		) : route === 'about' ? (
			<AboutPage />
		) : route === 'college' ? (
			<CollegePage />
		) : route === 'workshop' ? (
			<WorkshopPage />
		) : route === 'engineering' ? (
			<EngineeringPage />
		) : route === 'accreditation' ? (
			<AccreditationPage />
		) : route === 'gallery' ? (
			<GalleryPage />
		) : route === 'partnerships' ? (
			<PartnershipsPage />
		) : route === 'contact' ? (
			<ContactPage />
		) : route === 'privacy' ? (
			<PrivacyPage />
		) : route === 'faq' ? (
			<FAQPage />
		) : (
			<ApplyPage />
		)
	) : (
		<>
			<PageHeader
				eyebrow="404"
				title="We can’t find that page"
				text="The page may have moved. Return to the website home page."
			/>
			<section className="mx-auto max-w-6xl px-5 py-12">
				<a
					href="#home"
					className="rounded-lg bg-[#12414b] px-5 py-3 font-bold text-white"
				>
					Back to home
				</a>
			</section>
		</>

	)

	const pageTitles: Record<string, string> = {
		home: 'Home',
		about: 'About Us',
		college: 'YES Technology College',
		workshop: 'Automotive Workshop',
		engineering: 'Engineering Services',
		accreditation: 'Accreditation',
		gallery: 'Gallery',
		partnerships: 'Partnerships',
		contact: 'Contact Us',
		privacy: 'Privacy Notice',
		faq: 'FAQs',
		apply: 'Apply',
	}

	return (
		<div className="min-h-screen bg-[#eef1f3] text-[#14262e]">
			<SiteHeader
				route={route}
				menuOpen={menuOpen}
				onMenuToggle={() => setMenuOpen((value) => !value)}
			/>
			<main className="relative z-10 bg-[#eef1f3]">{page}</main>
			<CinematicFooter
				key={route}
				pageTitle={pageTitles[route] ?? 'YES Technology & Services'}
			/>
		</div>
	)
}

export default App
