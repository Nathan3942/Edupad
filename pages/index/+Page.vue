<template>
	<div id="page">
		<div id="accueil" :inert="hub" :style="{'background-image': 'url(./img/fond.png)'}">
			<a href="#contenu" class="lien-evitement" @click.prevent="allerAuContenu">{{ $t('allerAuContenuPrincipal') }}</a>
			<ul id="langues" :aria-label="$t('langue')">
				<li>
					<button type="button" class="bouton" :disabled="disabled" title="Français" aria-label="FR, Français" lang="fr" :aria-pressed="langue === 'fr' ? 'true' : 'false'" :class="{'selectionne': langue === 'fr'}" @click="modifierLangue('fr')">FR</button>
				</li>
				<li>
					<button type="button" class="bouton" :disabled="disabled" title="Español" aria-label="ES, Español" lang="es" :aria-pressed="langue === 'es' ? 'true' : 'false'" :class="{'selectionne': langue === 'es'}" @click="modifierLangue('es')">ES</button>
				</li>
				<li>
					<button type="button" class="bouton" :disabled="disabled" title="Italiano" aria-label="IT, Italiano" lang="it" :aria-pressed="langue === 'it' ? 'true' : 'false'" :class="{'selectionne': langue === 'it'}" @click="modifierLangue('it')">IT</button>
				</li>
				<li>
					<button type="button" class="bouton" :disabled="disabled" title="Euskaraz" aria-label="EU, Euskaraz" lang="eu" :aria-pressed="langue === 'eu' ? 'true' : 'false'" :class="{'selectionne': langue === 'eu'}" @click="modifierLangue('eu')">EU</button>
				</li>
				<li>
					<button type="button" class="bouton" :disabled="disabled" title="Deutsch" aria-label="DE, Deutsch" lang="de" :aria-pressed="langue === 'de' ? 'true' : 'false'" :class="{'selectionne': langue === 'de'}" @click="modifierLangue('de')">DE</button>
				</li>
				<li>
					<button type="button" class="bouton" :disabled="disabled" title="English" aria-label="EN, English" lang="en" :aria-pressed="langue === 'en' ? 'true' : 'false'" :class="{'selectionne': langue === 'en'}" @click="modifierLangue('en')">EN</button>
				</li>
				<li>
					<button type="button" class="bouton" :disabled="disabled" title="Hrvatski" aria-label="HR, Hrvatski" lang="hr" :aria-pressed="langue === 'hr' ? 'true' : 'false'" :class="{'selectionne': langue === 'hr'}" @click="modifierLangue('hr')">HR</button>
				</li>
			</ul>
			<div id="conteneur">
				<div id="contenu" tabindex="-1">
					<h1>
						<span>Edupad</span> <span>by Educlasse</span>
					</h1>
					<div>
						<p v-html="$t('slogan')" />
						<ul id="actions">
							<li>
								<button type="button" class="bouton" :disabled="disabled" @click="afficherModaleConnexion">{{ $t('seConnecter') }}</button>
							</li>
							<li v-if="creationCompte === 1">
								<button type="button" class="bouton" :disabled="disabled" @click="afficherModaleInscription">{{ $t('sInscrire') }}</button>
							</li>
							<li class="creer-pad" v-if="creationPadSansCompte === 1">
								<button type="button" class="bouton" :disabled="disabled" @click="afficherModaleCreer">{{ $t('creerPad') }}</button>
							</li>
						</ul>
					</div>
				</div>
				<footer id="credits">
					<!-- Licence AGPL-3.0 : crédit au projet d'origine et lien vers les sources de la version en service -->
					<ul>
						<li>{{ new Date().getFullYear() }}<span aria-hidden="true"> - </span></li>
						<li>Edupad, basé sur <a href="https://codeberg.org/ladigitale/digipad" target="_blank" rel="noreferrer">Digipad<span class="lecteur-ecran"> ({{ $t('nouvelOnglet') }})</span></a> de <a href="https://ladigitale.dev" target="_blank" rel="noreferrer">La Digitale<span class="lecteur-ecran"> ({{ $t('nouvelOnglet') }})</span></a><span aria-hidden="true"> - </span></li>
						<li>Licence <a href="https://github.com/Nathan3942/digipad/blob/educlasse/LICENSE" target="_blank" rel="noreferrer">AGPL-3.0<span class="lecteur-ecran"> ({{ $t('nouvelOnglet') }})</span></a><span aria-hidden="true"> - </span></li>
						<li><a href="https://github.com/Nathan3942/digipad/tree/educlasse" target="_blank" rel="noreferrer">{{ $t('codeSource') }}<span class="lecteur-ecran"> ({{ $t('nouvelOnglet') }})</span></a></li>
					</ul>
				</footer>
			</div>
		</div>

		<div class="conteneur-modale" v-if="modale === 'creer'">
			<div id="creation" class="modale" role="dialog" aria-modal="true" :aria-label="$t('creerPad')">
				<div class="en-tete">
					<h2 class="titre">{{ $t('creerPad') }}</h2>
					<button type="button" class="fermer" :disabled="disabledModale" :title="$t('fermer')" :aria-label="$t('fermer')" @click="fermerModaleCreer"><i class="material-icons" aria-hidden="true">close</i></button>
				</div>
				<div class="conteneur">
					<div class="contenu">
						<label for="champ-titre-pad">{{ $t('titrePad') }}</label>
						<input id="champ-titre-pad" type="text" maxlength="48" :value="titre" :disabled="disabledModale" @input="titre = $event.target.value">
						<label for="champ-motdepasse-pad">{{ $t('motDePassePad') }}</label>
						<p id="info-motdepasse-pad" class="information">{{ $t('infoMotDePassePad') }}</p>
						<p id="info-motdepasse" class="information">{{ $t('infoMotDePasse') }}</p>
						<div class="conteneur-motdepasse">
							<input id="champ-motdepasse-pad" :type="motsDePasseVisibles['champ-motdepasse-pad'] ? 'text' : 'password'" autocomplete="new-password" aria-describedby="info-motdepasse-pad info-motdepasse" maxlength="48" :value="motDePassePad" :disabled="disabledModale" @input="motDePassePad = $event.target.value" @keydown.enter="creerPad">
							<button type="button" class="icone" :disabled="disabledModale" :title="motsDePasseVisibles['champ-motdepasse-pad'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" :aria-label="motsDePasseVisibles['champ-motdepasse-pad'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" @click="basculerMotDePasseVisible('champ-motdepasse-pad')"><i class="material-icons" aria-hidden="true">{{ motsDePasseVisibles['champ-motdepasse-pad'] ? 'visibility_off' : 'visibility' }}</i></button>
						</div>
						<div class="actions">
							<button type="button" class="bouton" :disabled="disabledModale" @click="creerPad" v-if="!chargement">{{ $t('creer') }}</button>
							<div class="conteneur-chargement" v-else>
								<div class="chargement" />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<div class="conteneur-modale" v-else-if="modale === 'connexion' || modale === 'mot-de-passe-oublie' || modale === 'identifiant-oublie'">
			<div id="connexion" class="modale" role="dialog" aria-modal="true" :aria-label="$t('seConnecter')" v-if="modale === 'connexion'">
				<div class="en-tete">
					<h2 class="titre">{{ $t('seConnecter') }}</h2>
					<button type="button" class="fermer" :disabled="disabledModale" :title="$t('fermer')" :aria-label="$t('fermer')" @click="fermerModaleConnexion"><i class="material-icons" aria-hidden="true">close</i></button>
				</div>
				<div class="conteneur">
					<div class="contenu">
						<label for="champ-identifiant">{{ $t('identifiant') }}</label>
						<input id="champ-identifiant" type="text" autocomplete="username" maxlength="48" :value="identifiant" :disabled="disabledModale" @input="identifiant = $event.target.value">
						<label for="champ-motdepasse">{{ $t('motDePasse') }}</label>
						<div class="conteneur-motdepasse">
							<input id="champ-motdepasse" :type="motsDePasseVisibles['champ-motdepasse'] ? 'text' : 'password'" autocomplete="current-password" maxlength="48" :value="motDePasse" :disabled="disabledModale" @input="motDePasse = $event.target.value" @keydown.enter="seConnecter">
							<button type="button" class="icone" :disabled="disabledModale" :title="motsDePasseVisibles['champ-motdepasse'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" :aria-label="motsDePasseVisibles['champ-motdepasse'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" @click="basculerMotDePasseVisible('champ-motdepasse')"><i class="material-icons" aria-hidden="true">{{ motsDePasseVisibles['champ-motdepasse'] ? 'visibility_off' : 'visibility' }}</i></button>
						</div>
						<button type="button" class="motdepasse-oublie" :disabled="disabledModale" @click="afficherModaleMotDePasseOublie" v-html="$t('motDePasseOublie')" />
						<button type="button" class="identifiant-oublie" :disabled="disabledModale" @click="afficherModaleIdentifiantOublie" v-html="$t('identifiantOublie')" />
						<div class="actions">
							<button type="button" class="bouton" :disabled="disabledModale" @click="seConnecter" v-if="!chargement">{{ $t('valider') }}</button>
							<div class="conteneur-chargement" v-else>
								<div class="chargement" />
							</div>
						</div>
					</div>
				</div>
			</div>
			<div id="motdepasse-oublie" class="modale" role="dialog" aria-modal="true" :aria-label="$t('motDePasseOublie')" v-else-if="modale === 'mot-de-passe-oublie'">
				<div class="en-tete">
					<h2 class="titre">{{ $t('motDePasseOublie') }}</h2>
					<button type="button" class="fermer" :disabled="disabledModale" :title="$t('fermer')" :aria-label="$t('fermer')" @click="fermerModaleMotDePasseOublie"><i class="material-icons" aria-hidden="true">close</i></button>
				</div>
				<div class="conteneur">
					<div class="contenu">
						<label for="champ-identifiant">{{ $t('identifiant') }}</label>
						<input id="champ-identifiant" type="text" autocomplete="username" maxlength="48" :value="identifiant" :disabled="disabledModale" @input="identifiant = $event.target.value">
						<label for="champ-email">{{ $t('email') }}</label>
						<input id="champ-email" type="email" autocomplete="email" :value="email" :disabled="disabledModale" @input="email = $event.target.value" @keydown.enter="envoyerMotDePasse">
						<button type="button" class="identifiant-oublie" :disabled="disabledModale" @click="afficherModaleIdentifiantOublie" v-html="$t('identifiantOublie')" />
						<div class="actions">
							<button type="button" class="bouton" :disabled="disabledModale" @click="envoyerMotDePasse" v-if="!chargement">{{ $t('valider') }}</button>
							<div class="conteneur-chargement" v-else>
								<div class="chargement" />
							</div>
						</div>
					</div>
				</div>
			</div>
			<div id="identifiant-oublie" class="modale" role="dialog" aria-modal="true" :aria-label="$t('identifiantOublie')" v-else-if="modale === 'identifiant-oublie'">
				<div class="en-tete">
					<h2 class="titre">{{ $t('identifiantOublie') }}</h2>
					<button type="button" class="fermer" :disabled="disabledModale" :title="$t('fermer')" :aria-label="$t('fermer')" @click="fermerModaleIdentifiantOublie"><i class="material-icons" aria-hidden="true">close</i></button>
				</div>
				<div class="conteneur">
					<div class="contenu">
						<label for="champ-email">{{ $t('email') }}</label>
						<input id="champ-email" type="email" autocomplete="email" :value="email" :disabled="disabledModale" @input="email = $event.target.value" @keydown.enter="envoyerIdentifiant">
						<div class="actions">
							<button type="button" class="bouton" :disabled="disabledModale" @click="envoyerIdentifiant" v-if="!chargement">{{ $t('valider') }}</button>
							<div class="conteneur-chargement" v-else>
								<div class="chargement" />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<div class="conteneur-modale" v-else-if="modale === 'inscription'">
			<div id="inscription" class="modale" role="dialog" aria-modal="true" :aria-label="$t('sInscrire')">
				<div class="en-tete">
					<h2 class="titre">{{ $t('sInscrire') }}</h2>
					<button type="button" class="fermer" :disabled="disabledModale" :title="$t('fermer')" :aria-label="$t('fermer')" @click="fermerModaleInscription"><i class="material-icons" aria-hidden="true">close</i></button>
				</div>
				<div class="conteneur">
					<div class="contenu">
						<label for="champ-identifiant">{{ $t('identifiant') }}</label>
						<p id="info-identifiant" class="information">{{ $t('infoIdentifiant') }}</p>
						<input id="champ-identifiant" type="text" autocomplete="username" aria-describedby="info-identifiant" maxlength="48" :value="identifiant" :disabled="disabledModale" @input="identifiant = $event.target.value">
						<label for="champ-email">{{ $t('email') }}</label>
						<input id="champ-email" type="email" autocomplete="email" :value="email" :disabled="disabledModale" @input="email = $event.target.value">
						<label for="champ-motdepasse">{{ $t('motDePasse') }}</label>
						<p id="info-motdepasse" class="information">{{ $t('infoMotDePasse') }}</p>
						<div class="conteneur-motdepasse">
							<input id="champ-motdepasse" :type="motsDePasseVisibles['champ-motdepasse'] ? 'text' : 'password'" autocomplete="new-password" aria-describedby="info-motdepasse" maxlength="48" :value="motDePasse" :disabled="disabledModale" @input="motDePasse = $event.target.value">
							<button type="button" class="icone" :disabled="disabledModale" :title="motsDePasseVisibles['champ-motdepasse'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" :aria-label="motsDePasseVisibles['champ-motdepasse'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" @click="basculerMotDePasseVisible('champ-motdepasse')"><i class="material-icons" aria-hidden="true">{{ motsDePasseVisibles['champ-motdepasse'] ? 'visibility_off' : 'visibility' }}</i></button>
						</div>
						<label for="champ-confirmation-motdepasse">{{ $t('confirmationMotDePasse') }}</label>
						<div class="conteneur-motdepasse">
							<input id="champ-confirmation-motdepasse" :type="motsDePasseVisibles['champ-confirmation-motdepasse'] ? 'text' : 'password'" autocomplete="new-password" maxlength="48" :value="confirmationMotDePasse" :disabled="disabledModale" @input="confirmationMotDePasse = $event.target.value" @keydown.enter="sInscrire">
							<button type="button" class="icone" :disabled="disabledModale" :title="motsDePasseVisibles['champ-confirmation-motdepasse'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" :aria-label="motsDePasseVisibles['champ-confirmation-motdepasse'] ? $t('masquerMotDePasse') : $t('afficherMotDePasse')" @click="basculerMotDePasseVisible('champ-confirmation-motdepasse')"><i class="material-icons" aria-hidden="true">{{ motsDePasseVisibles['champ-confirmation-motdepasse'] ? 'visibility_off' : 'visibility' }}</i></button>
						</div>
						<div class="actions">
							<button type="button" class="bouton" :disabled="disabledModale" @click="sInscrire" v-if="!chargement">{{ $t('valider') }}</button>
							<div class="conteneur-chargement" v-else>
								<div class="chargement" />
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<Notification :notification="notification" @fermer="notification = ''" />

		<Message :message="message" @elementPrecedent="definirElementPrecedent" @fermer="fermerMessage" v-if="message !== ''" />

		<ChargementPage :chargement="chargementPage" />
	</div>
</template>

<script>
import axios from 'axios'
import ChargementPage from '#root/components/chargement-page.vue'
import Message from '#root/components/message.vue'
import Notification from '#root/components/notification.vue'
import { allerAuContenu, basculerMotDePasseVisible, definirElementPrecedent, fermerMessage, gererFocus, modifierLangue, piegerFocus } from '#root/renderer/methodes-communes.js'

export default {
	name: 'DigipadAccueil',
	components: {
		ChargementPage,
		Message,
		Notification
	},
	data () {
		return {
			chargementPage: true,
			chargement: false,
			message: '',
			notification: '',
			modale: '',
			motsDePasseVisibles: {},
			titre: '',
			motDePassePad: '',
			identifiant: '',
			motDePasse: '',
			confirmationMotDePasse: '',
			email: '',
			hub: false,
			elementPrecedent: null,
			hote: this.$pageContext.pageProps.hote,
			langues: this.$pageContext.pageProps.langues,
			langue: this.$pageContext.pageProps.langue,
			creationCompte: 1,
			creationPadSansCompte: 0,
			version: app_version,
			mentionsLegales: import.meta.env.VITE_LEGAL_TERMS_LINK || '',
			lienEduclasse: import.meta.env.VITE_EDUCLASSE_LINK || ''
		}
	},
	computed: {
		tabIndex () {
			return this.modale === '' && this.message === '' && !this.hub ? 0 : -1
		},
		tabIndexModale () {
			return this.message === '' ? 0 : -1
		},
		disabled () {
			return this.modale === '' && this.message === '' && !this.hub ? false : true
		},
		disabledModale () {
			return this.message === '' ? false : true
		}
	},
	created () {
		const params = this.$pageContext.pageProps.params
		const langueNav = navigator.language.substring(0, 2)
		const langueParam = params.lang
		if (langueParam && langueParam !== '' && this.langues.includes(langueParam) === true) {
			this.langue = langueParam
			localStorage.setItem('digipad_lang', langueParam)
		} else if (!langueParam && langueNav !== '' && this.langues.includes(langueNav) === true) {
			this.langue = langueNav
		} 
		if (localStorage.getItem('digipad_lang')) {
			this.langue = localStorage.getItem('digipad_lang')
		}
		this.$i18n.locale = this.langue
		if (this.langue !== this.$pageContext.pageProps.langue) {
			this.$socket.emit('modifierlangue', this.langue)
		}
		if (import.meta.env.VITE_CREATE_ACCOUNT && import.meta.env.VITE_CREATE_ACCOUNT !== '') {
			this.creationCompte = parseInt(import.meta.env.VITE_CREATE_ACCOUNT)
		}
		if (import.meta.env.VITE_PAD_WITHOUT_ACCOUNT && import.meta.env.VITE_PAD_WITHOUT_ACCOUNT !== '') {
			this.creationPadSansCompte = parseInt(import.meta.env.VITE_PAD_WITHOUT_ACCOUNT)
		}
	},
	mounted () {
		document.getElementsByTagName('html')[0].setAttribute('lang', this.langue)
		this.chargementPage = false
		document.addEventListener('keydown', this.gererClavier, false)
		window.addEventListener('message', this.gererMessageHub, false)
	},
	beforeUnmount () {
		document.removeEventListener('keydown', this.gererClavier, false)
		window.removeEventListener('message', this.gererMessageHub, false)
	},
	watch: {
		modale () {
			this.motsDePasseVisibles = {}
		}
	},
	methods: {
		basculerMotDePasseVisible,
		allerAuContenu,
		afficherModaleCreer () {
			this.elementPrecedent = (document.activeElement || document.body)
			this.modale = 'creer'
			this.$nextTick(() => {
				document.querySelector('.modale input')?.focus()
			})
		},
		creerPad () {
			if (this.titre.trim() !== '' && this.motDePassePad.trim() !== '' && this.motDePassePad.trim().length < 8) {
				this.message = this.$t('motDePasseTropCourt')
				return
			}
			if (this.titre.trim() !== '' && this.motDePassePad.trim() !== '') {
				this.chargement = true
				axios.post(this.hote + '/api/creer-pad-sans-compte', {
					titre: this.titre.trim(),
					motdepasse: this.motDePassePad.trim()
				}).then((reponse) => {
					const donnees = reponse.data
					window.location.href = '/p/' + donnees.id + '/' + donnees.token
				}).catch((err) => {
					this.chargement = false
					if (err.response?.status === 429) {
						this.message = this.$t('erreurTentativesNombreuses')
					} else if (err.response?.data === 'motdepasse_trop_court') {
						this.message = this.$t('motDePasseTropCourt')
					} else if (err.response?.data === 'titre_invalide' || err.response?.data === 'motdepasse_invalide') {
						this.message = this.$t('remplirChamps')
					} else if (err.response?.data === 'erreur_creation') {
						this.message = this.$t('erreurCreationPad')
					} else {
						this.message = this.definirMessageErreur(err)
					}
				})
			} else {
				this.message = this.$t('remplirChamps')
			}
		},
		fermerModaleCreer () {
			this.modale = ''
			this.titre = ''
			this.motDePassePad = ''
			this.gererFocus()
		},
		afficherModaleConnexion () {
			this.elementPrecedent = (document.activeElement || document.body)
			this.modale = 'connexion'
			this.$nextTick(() => {
				document.querySelector('.modale input')?.focus()
			})
		},
		seConnecter () {
			const identifiant = this.identifiant.trim()
			const motdepasse = this.motDePasse.trim()
			if (identifiant !== '' && motdepasse !== '') {
				this.chargement = true
				axios.post(this.hote + '/api/connexion', {
					identifiant: identifiant,
					motdepasse: motdepasse
				}).then((reponse) => {
					window.location.href = '/u/' + reponse.data.identifiant
				}).catch((err) => {
					this.chargement = false
					if (err.response?.data === 'erreur_tentatives_identifiant') {
						this.message = this.$t('erreurTentativesIdentifiant')
					} else if (err.response?.status === 429) {
						this.message = this.$t('erreurTentativesNombreuses')
					} else if (err.response?.data === 'erreur_connexion') {
						this.message = this.$t('informationsConnexionIncorrectes')
					} else {
						this.message = this.definirMessageErreur(err)
					}
				})
			} else {
				this.message = this.$t('remplirChamps')
			}
		},
		afficherModaleInscription () {
			this.elementPrecedent = (document.activeElement || document.body)
			this.modale = 'inscription'
			this.$nextTick(() => {
				document.querySelector('.modale input')?.focus()
			})
		},
		sInscrire () {
			const identifiant = this.identifiant.trim()
			const motdepasse = this.motDePasse.trim()
			const email = this.email.trim()
			if (identifiant !== '' && motdepasse !== '' && motdepasse.length < 8) {
				this.message = this.$t('motDePasseTropCourt')
				return
			}
			if (identifiant !== '' && this.verifierIdentifiant(identifiant) === true && motdepasse !== '' && motdepasse === this.confirmationMotDePasse.trim() && email !== '' && this.$verifierEmail(email) === true) {
				this.chargement = true
				axios.post(this.hote + '/api/inscription', {
					identifiant: identifiant,
					motdepasse: motdepasse,
					email: email
				}).then((reponse) => {
					const donnees = reponse.data
					if (donnees === 'activation_demandee') {
						this.chargement = false
						this.fermerModaleInscription()
						setTimeout(() => {
							this.message = this.$t('activationEnvoyee')
						}, 100)
					} else if (donnees === 'compte_cree') {
						window.location.href = '/u/' + identifiant
					}
				}).catch((err) => {
					this.chargement = false
					if (err.response?.status === 429) {
						this.message = this.$t('erreurTentativesNombreuses')
					} else if (err.response?.data === 'utilisateur_existe_deja') {
						this.message = this.$t('identifiantExisteDeja', { identifiant: identifiant })
					} else if (err.response?.data === 'email_existe_deja') {
						this.message = this.$t('emailExisteDeja', { email: email })
					} else if (err.response?.data === 'motdepasse_trop_court') {
						this.message = this.$t('motDePasseTropCourt')
					} else if (err.response?.data === 'identifiant_invalide') {
						this.message = this.$t('identifiantNonConforme')
					} else if (err.response?.data === 'email_invalide') {
						this.message = this.$t('erreurEmail')
					} else if (err.response?.data === 'erreur_email') {
						this.message = this.$t('erreurEnvoiEmail')
					} else {
						this.message = this.definirMessageErreur(err)
					}
				})
			} else if (identifiant === '' || motdepasse === '' || this.confirmationMotDePasse.trim() === '' || email === '') {
				this.message = this.$t('remplirChamps')
			} else if (this.verifierIdentifiant(identifiant) === false) {
				this.message = this.$t('identifiantNonConforme')
			} else if (motdepasse !== this.confirmationMotDePasse.trim()) {
				this.message = this.$t('motsDePassePasIdentiques')
			} else if (this.$verifierEmail(email) === false) {
				this.message = this.$t('erreurEmail')
			}
		},
		verifierIdentifiant (identifiant) {
			let conforme = false
			if (identifiant.match(/^[\w-]+$/)) {
				conforme = true
			}
			if (identifiant.length < 3) {
				conforme = false
			}
			return conforme
		},
		afficherModaleMotDePasseOublie () {
			this.motDePasse = ''
			this.modale = 'mot-de-passe-oublie'
			this.$nextTick(() => {
				document.querySelector('.modale input')?.focus()
			})
		},
		envoyerMotDePasse () {
			if (this.identifiant.trim() !== '' && this.email.trim() !== '' && this.$verifierEmail(this.email.trim()) === true) {
				this.chargement = true
				axios.post(this.hote + '/api/mot-de-passe-oublie', {
					identifiant: this.identifiant.trim(),
					email: this.email.trim()
				}).then(() => {
					this.chargement = false
					this.fermerModaleMotDePasseOublie()
					setTimeout(() => {
						this.message = this.$t('emailEnvoye')
					}, 100)
				}).catch((err) => {
					this.chargement = false
					if (err.response?.status === 429) {
						this.message = this.$t('erreurTentativesNombreuses')
					} else {
						this.message = this.definirMessageErreur(err)
					}
				})
			} else if (this.identifiant.trim() === '' || this.email.trim() === '') {
				this.message = this.$t('remplirChamps')
			} else if (this.$verifierEmail(this.email.trim()) === false) {
				this.message = this.$t('erreurEmail')
			}
		},
		fermerModaleConnexion () {
			this.modale = ''
			this.identifiant = ''
			this.motDePasse = ''
			this.gererFocus()
		},
		fermerModaleInscription () {
			this.modale = ''
			this.identifiant = ''
			this.email = ''
			this.motDePasse = ''
			this.confirmationMotDePasse = ''
			this.gererFocus()
		},
		fermerModaleMotDePasseOublie () {
			this.modale = ''
			this.identifiant = ''
			this.email = ''
			this.gererFocus()
		},
		afficherModaleIdentifiantOublie () {
			this.email = ''
			this.modale = 'identifiant-oublie'
			this.$nextTick(() => {
				document.querySelector('.modale input')?.focus()
			})
		},
		envoyerIdentifiant () {
			if (this.email.trim() !== '' && this.$verifierEmail(this.email.trim()) === true) {
				this.chargement = true
				axios.post(this.hote + '/api/identifiant-oublie', {
					email: this.email.trim()
				}).then(() => {
					this.chargement = false
					this.fermerModaleIdentifiantOublie()
					setTimeout(() => {
						this.message = this.$t('identifiantEnvoye')
					}, 100)
				}).catch((err) => {
					this.chargement = false
					if (err.response?.status === 429) {
						this.message = this.$t('erreurTentativesNombreuses')
					} else {
						this.message = this.definirMessageErreur(err)
					}
				})
			} else if (this.email.trim() === '') {
				this.message = this.$t('remplirChamps')
			} else if (this.$verifierEmail(this.email.trim()) === false) {
				this.message = this.$t('erreurEmail')
			}
		},
		fermerModaleIdentifiantOublie () {
			this.modale = ''
			this.email = ''
			this.gererFocus()
		},
		modifierLangue,
		ouvrirHub () {
			this.elementPrecedent = (document.activeElement || document.body)
			this.hub = true
			this.$nextTick(() => {
				document.querySelector('#hub button')?.focus()
			})
		},
		gererMessageHub (event) {
			if (event.origin !== 'https://ladigitale.dev') return
			if (typeof event.data !== 'object' || event.data === null) return
			if (event.data.message === 'fermer-hub') {
				this.fermerHub()
			}
		},
		fermerHub () {
			this.hub = false
			this.gererFocus()
		},
		fermerMessage,
		definirElementPrecedent,
		gererClavier (event) {
			if (event.key === 'Escape' && this.message !== '') {
				this.fermerMessage()
			} else if (event.key === 'Escape' && this.modale === 'creer') {
				this.fermerModaleCreer()
			} else if (event.key === 'Escape' && this.modale === 'connexion') {
				this.fermerModaleConnexion()
			} else if (event.key === 'Escape' && this.modale === 'mot-de-passe-oublie') {
				this.fermerModaleMotDePasseOublie()
			} else if (event.key === 'Escape' && this.modale === 'identifiant-oublie') {
				this.fermerModaleIdentifiantOublie()
			} else if (event.key === 'Escape' && this.modale === 'inscription') {
				this.fermerModaleInscription()
			} else if (event.key === 'Escape' && this.hub) {
				this.hub = false
				this.gererFocus()
			} else if (event.key === 'Tab') {
				if (this.message !== '') {
					const modale = document.querySelector('#message')
					this.piegerFocus(event, modale)
				} else if (this.modale !== '') {
					const modale = document.querySelector('.modale')
					this.piegerFocus(event, modale)
				}
			}
		},
		gererFocus,
		piegerFocus
	}
}
</script>

<style scoped>
#page,
#accueil {
	width: 100%;
	height: 100%;
}

#accueil {
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;
}

#langues {
	position: fixed;
	display: flex;
	top: 1rem;
	right: 1rem;
	z-index: 10;
}

#langues button {
	display: flex;
	justify-content: center;
	align-items: center;
	font-size: 1.4rem;
	width: 3rem;
	height: 3rem;
	background: #fff;
	border-radius: 50%;
	border: 1px solid #ddd;
	margin-right: 1rem;
	cursor: pointer;
}

#langues button.selectionne {
    background: #242f3d;
    color: #fff;
    border: 1px solid #222;
    cursor: default;
}

#langues li:last-child button {
	margin-right: 0;
}

#conteneur {
	position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
	flex-wrap: wrap;
	overflow: auto;
}

#contenu {
	max-width: 76em;
	text-align: center;
	padding: 12em 1em 6em;
	margin: auto;
}

#conteneur h1 {
    font-family: 'Mona Sans Expanded', sans-serif;
    font-size: 3em;
    margin-bottom: 0.85em;
    line-height: 1.4;
}

#conteneur p {
    font-size: 1.25em;
    line-height: 1.4;
    margin-bottom: 1.5em;
}

#actions {
	display: flex;
	list-style: none;
	justify-content: center;
	flex-wrap: wrap;
}

#actions .bouton {
	display: flex;
	justify-content: center;
	align-items: center;
	width: 180px;
    line-height: 1;
    font-size: 1em;
    font-weight: 700;
    text-transform: uppercase;
	padding: 1em 1.5em;
	margin-right: 1em;
    border: 2px solid #00ced1;
	border-radius: 2em;
    background: #46fbff;
	cursor: pointer;
    transition: all 0.1s ease-in;
	text-align: center;
}

#actions .bouton:hover {
	text-shadow: 1px 1px 1px rgba(0, 0, 0, 0.2);
	background: #fff;
}

#actions a.bouton {
	width: auto;
	color: #001d1d;
	text-decoration: none;
}

#credits {
	width: 100%;
	margin: 0 auto 0.75em;
}

#credits ul,
#credits p {
	list-style: none;
    font-size: 1em;
    line-height: 1.2;
    margin-bottom: 1em;
	text-align: center;
}

#credits ul:first-child li {
	display: inline;
}

#credits ul:last-child {
	display: flex;
	justify-content: center;
	align-items: center;
	flex-wrap: wrap;
}

#credits ul:last-child li {
	display: flex;
	align-items: center;
}

#credits ul:last-child a {
	margin: 0 5px;
}

#credits ul:last-child > li:first-child > span {
	margin-left: 5px;
}

#credits ul:last-child a.doc,
#credits .hub {
	display: inline-flex;
	font-size: 0;
	line-height: 0;
}

#credits ul:last-child a.doc {
	margin: 0 3px;
}

#credits .hub {
	margin-left: 3px;
	cursor: pointer;
}

#hub {
	position: fixed;
	visibility: hidden;
	opacity: 0;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
	z-index: -1;
}

#hub.ouvert {
	visibility: visible;
	opacity: 1;
    animation: fonduEntrant linear 0.1s;
	z-index: 100000;
}

#hub iframe {
	width: 100%;
    height: 100%;
}

#hub button {
	font-size: 0;
	color: #fff;
	position: absolute;
	top: 15px;
	right: 15px;
	cursor: pointer;
}

#motdepasse-oublie #champ-email,
#connexion .conteneur-motdepasse {
	margin-bottom: 10px;
}

.modale .contenu .motdepasse-oublie,
.modale .contenu .identifiant-oublie {
	font-size: 12px;
	cursor: pointer;
	background: none;
	border: none;
	padding: 0;
	display: block;
	width: 100%;
	text-align: left;
	font-family: inherit;
	color: inherit;
}

.modale .contenu .motdepasse-oublie {
	margin-bottom: 4px;
}

.modale .contenu .identifiant-oublie {
	margin-bottom: 20px;
}

@media screen and (max-width: 359px) {
	#contenu {
		padding: 4em 1em 2em;
	}

	#actions .bouton {
		font-size: 0.75em!important;
		width: 130px;
		padding: 1em 0.5em;
	}
}

@media screen and (orientation: landscape) and (max-height: 479px) {
	#creation,
	#connexion,
	#inscription {
		height: 90%;
	}
}

@media screen and (min-width: 360px) and (max-width: 599px) {
	#contenu {
		padding: 5em 1em 2.5em;
	}

	#actions .bouton {
		width: 145px;
	}
}

@media screen and (max-width: 399px) {
	#conteneur h1 span {
		display: block;
	}
}

@media screen and (max-width: 599px) {
	#conteneur h1 {
		font-size: 2em;
		margin-bottom: 1em;
	}

	#conteneur p {
		font-size: 1em;
		margin-bottom: 1.2em;
	}

	#actions .bouton {
		font-size: 0.85em;
	}

	#credits ul,
	#credits p {
		font-size: 0.85em;
	}

	#hub button {
		top: 5px;
		right: 5px;
	}

	#hub button svg {
		width: 24px;
		height: 24px;
	}
}

@media screen and (max-width: 767px) {
	#actions li:has(+ .creer-pad) .bouton {
		margin-right: 0;
	}

	#actions .creer-pad {
		width: 100%;
		margin-top: 1em;
	}

	#actions .creer-pad .bouton {
		margin: auto!important;
	}
}

@media screen and (max-width: 599px) and (orientation: landscape) {
	#contenu {
		padding: 2em 1em 1.5em!important;
	}
}

@media screen and (min-width: 600px) and (max-width: 820px) and (orientation: landscape) {
	#contenu {
		padding: 3em 1em 1.5em!important;
	}
}

@media screen and (max-width: 820px) and (orientation: landscape) {
	#conteneur p {
		font-size: 1em!important;
	}

	#credits ul,
	#credits p {
		font-size: 0.85em!important;
		margin-bottom: 0.85em!important;
	}
}

@media screen and (max-width: 1023px) and (orientation: landscape) {
	#contenu {
		padding: 7em 1em 3.5em;
	}
}

@media screen and (max-width: 850px) and (max-height: 500px) {
	#conteneur h1 {
		font-size: 2em;
		margin-bottom: 1em;
	}

	#conteneur p {
		font-size: 1em;
		margin-bottom: 1.2em;
	}

	#credits ul,
	#credits p {
		font-size: 0.85em!important;
	}

	#actions .bouton {
		font-size: 0.85em!important;
	}
}
</style>
