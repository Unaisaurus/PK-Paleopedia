<!-- The cross-section of rock layers on the front page, drawn the way geological surveys draw them. -->
<script lang="ts">
	const WIDTH = 1600;
	const HEIGHT = 260;

	const curve = (y: number, height: number, phase: number) => {
		const points = Array.from({ length: 73 }, (_, i) => {
			const x = i * 25 - 100;
			return `${x} ${(y + height * Math.sin(x / 210 + phase) + height * 0.4 * Math.sin(x / 83 + phase * 2)).toFixed(1)}`;
		});
		return `M${points.join('L')}`;
	};

	const beds = [
		{ color: '#d9c48f', rock: 'soil', line: curve(34, 5, 0.4) },
		{ color: '#fd9a52', rock: 'gravel', line: curve(58, 6, 0.9) },
		{ color: '#7fc64e', rock: 'chalk', line: curve(92, 8, 1.3) },
		{ color: '#34b2c9', rock: 'limestone', line: curve(146, 9, 1.8) }
	];
	const below = curve(192, 5, 2.6);
	const tilted = [
		{ color: '#b768c4', rock: 'sand', y: 60 },
		{ color: '#f0643f', rock: 'shale', y: 128 },
		{ color: '#67a599', rock: 'gravel', y: 184 },
		{ color: '#cb8c37', rock: 'sand', y: 236 },
		{ color: '#d9c48f', rock: 'shale', y: 300 }
	];
	const area = (line: string) => `${line}V${HEIGHT + 60}H-100Z`;
</script>

<svg viewBox="0 0 {WIDTH} {HEIGHT}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
	<defs>
		<pattern id="strata-soil" width="28" height="18" patternUnits="userSpaceOnUse">
			<path d="M4 6v5M10 2v4M16 9v5M23 3v5M7 13l2 3M20 12l-2 3" />
		</pattern>
		<pattern id="strata-gravel" width="36" height="22" patternUnits="userSpaceOnUse">
			<path d="M4 6a5 3 0 1 0 10 0 5 3 0 1 0-10 0M22 4a3.500 2.500 0 1 0 7 0 3.500 2.500 0 1 0-7 0M16 15a6 3.500 0 1 0 12 0 6 3.500 0 1 0-12 0" />
		</pattern>
		<pattern id="strata-chalk" width="32" height="20" patternUnits="userSpaceOnUse">
			<path d="M2 1h10M18 1h12M8 1v7M2 11h13M21 11h9M24 11v7" />
		</pattern>
		<pattern id="strata-limestone" width="32" height="20" patternUnits="userSpaceOnUse">
			<path d="M0 1h32M0 11h32M8 1v10M24 11v10" />
		</pattern>
		<pattern id="strata-sand" width="24" height="16" patternUnits="userSpaceOnUse">
			<path d="M3 3h.01M11 5h.01M19 2h.01M7 10h.01M15 12h.01M22 9h.01" stroke-width="2.6" />
		</pattern>
		<pattern id="strata-shale" width="32" height="14" patternUnits="userSpaceOnUse">
			<path d="M1 3h13M19 3h9M7 10h15M27 10h4" />
		</pattern>
		<clipPath id="strata-below"><path d={area(below)} /></clipPath>
		<clipPath id="strata-left"><path d="M0-20H1060L1172 {HEIGHT}H0Z" /></clipPath>
		<clipPath id="strata-right"><path d="M1060-20H{WIDTH}V{HEIGHT}H1172Z" /></clipPath>
		<g id="strata-beds">
			{#each beds as { color, rock, line }}
				<path class="bed" style:--c={color} d={area(line)} />
				<path fill="url(#strata-{rock})" d={area(line)} />
				<path class="line" d={line} />
			{/each}
			<g clip-path="url(#strata-below)">
				<g transform="rotate(-7 800 200)">
					{#each tilted as { color, rock, y }}
						<rect class="bed" style:--c={color} x="-300" {y} width="2300" height="200" />
						<rect fill="url(#strata-{rock})" x="-300" {y} width="2300" height="200" />
						<path class="line" d="M-300 {y}H2000" />
					{/each}
				</g>
			</g>
			<path class="line" d={below} />
		</g>
	</defs>
	<g clip-path="url(#strata-left)"><use href="#strata-beds" /></g>
	<g clip-path="url(#strata-right)"><use href="#strata-beds" y="30" /></g>
	<path class="line" d="M1072 6L1172 {HEIGHT}" />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: clamp(110px, 15vw, 210px);
	}
	pattern path {
		fill: none;
		stroke: light-dark(rgb(17 27 20 / 0.62), rgb(242 246 238 / 0.42));
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.bed {
		fill: light-dark(var(--c), color-mix(in oklab, var(--c) 42%, #0e130f));
	}
	.line {
		fill: none;
		stroke: light-dark(#17211a, #e9eee5);
		stroke-width: 2.2;
	}
</style>
