import axios from 'axios'

export default {
	afficherCodeQR () {
		this.elementPrecedent = (document.activeElement || document.body)
		this.modale = 'code-qr'
		this.$nextTick(() => {
			const lien = this.hote + '/p/' + this.pad.id + '/' + this.pad.token
			this.codeqr = new QRCode('qr', {
				text: lien,
				width: 360,
				height: 360,
				colorDark: '#000000',
				colorLight: '#ffffff',
				correctLevel: QRCode.CorrectLevel.H
			})
			document.querySelector('.modale .fermer')?.focus()
		})
	},
	afficherCodeAcces () {
		this.modificationCode = false
		this.codeVisible = true
		this.$nextTick(() => {
			if (document.querySelector('#code-acces')) {
				document.querySelector('#code-acces .icone:last-child')?.focus()
			} else {
				document.querySelector('.modale .icone')?.focus()
			}
		})
	},
	masquerCodeAcces () {
		this.modificationCode = false
		this.codeVisible = false
		this.$nextTick(() => {
			if (document.querySelector('#code-acces')) {
				document.querySelector('#code-acces .icone:last-child')?.focus()
			} else {
				document.querySelector('.modale .icone')?.focus()
			}
		})
	},
	afficherModifierCodeAcces () {
		this.codeVisible = true
		this.modificationCode = true
		this.$nextTick(() => {
			document.querySelector('#code-acces .icone:first-of-type')?.focus()
		})
	},
	annulerModifierCodeAcces () {
		this.codeVisible = false
		this.modificationCode = false
		this.$nextTick(() => {
			document.querySelector('#code-acces .icone:first-of-type')?.focus()
		})
	},
	modifierCodeAcces () {
		const code = document.querySelector('#code-acces input').value
		if (this.pad.code !== code && code !== '') {
			this.$socket.emit('modifiercodeacces', this.pad.id, code, this.identifiant)
			this.chargement = true
		}
	},
	verifierCodeAcces () {
		if (this.codeAcces !== '') {
			this.chargement = true
			axios.post(this.hote + '/api/verifier-code-acces', {
				pad: this.pad.id,
				code: this.codeAcces
			}).then((reponse) => {
				const donnees = reponse.data
				this.chargement = false
				this.accesAutorise = true
				this.blocs = donnees.blocs
				this.activite = donnees.activite
				this.pad.affichage = donnees.pad.affichage
				this.pad.colonnes = donnees.pad.colonnes
				this.pad.affichageColonnes = donnees.pad.affichageColonnes
				this.pad.fondUrl = donnees.pad.fondUrl
				if (this.pad.affichage === 'colonnes') {
					this.definirColonnes(this.blocs)
					if (!this.mobile) {
						this.$nextTick(() => {
							this.activerDefilementHorizontal()
						})
					}
				}
				this.afficherBlocURL()
				this.$socket.emit('connexion', { pad: this.pad.id, identifiant: this.identifiant, nom: this.nom })
				this.fermerModaleCodeAcces()
			}).catch((err) => {
				this.chargement = false
				if (err.response?.data?.message === 'code_incorrect') {
					this.message = this.$t('codePasCorrect')
				} else {
					this.message = this.definirMessageErreur(err)
				}
			})
		}
	},
	fermerModaleCodeAcces () {
		this.codeAcces = ''
		this.modale = ''
		this.modificationCode = false
		this.codeVisible = false
		this.gererFocus()
	},
	deconnexion () {
		const identifiant = this.identifiant
		axios.post(this.hote + '/api/deconnexion').then(() => {
			this.$socket.emit('deconnexion', identifiant)
			window.location.replace('/')
		}).catch((err) => {
			this.message = this.definirMessageErreur(err)
		})
	},
	afficherModaleModifierMotDePasse () {
		this.menu = ''
		this.modale = 'modifier-mot-de-passe'
		this.$nextTick(() => {
			document.querySelector('#champ-motdepasse-actuel')?.focus()
		})
	},
	modifierMotDePasse () {
		const motDePasse = this.motDePasse
		const nouveauMotDePasse = this.nouveauMotDePasse
		if (nouveauMotDePasse !== '' && nouveauMotDePasse.length < 8) {
			this.message = this.$t('motDePasseTropCourt')
			return
		}
		if (motDePasse !== '' && nouveauMotDePasse !== '') {
			this.modale = ''
			this.chargement = true
			axios.post(this.hote + '/api/modifier-mot-de-passe-pad', {
				pad: this.pad.id,
				identifiant: this.identifiant,
				motdepasse: motDePasse,
				nouveaumotdepasse: nouveauMotDePasse
			}).then(() => {
				this.notification = this.$t('motDePasseModifie')
				this.fermerModaleModifierMotDePasse()
				this.chargement = false
			}).catch((err) => {
				this.chargement = false
				if (err.response?.data === 'non_connecte') {
					window.location.replace('/')
				} else if (err.response?.data === 'motdepasse_trop_court') {
					this.message = this.$t('motDePasseTropCourt')
				} else if (err.response?.data === 'motdepasse_incorrect') {
					this.message = this.$t('motDePasseActuelPasCorrect')
				} else {
					this.message = this.definirMessageErreur(err)
				}
			})
		} else {
			this.message = this.$t('remplirChamps')
		}
	},
	fermerModaleModifierMotDePasse () {
		this.modale = ''
		this.motDePasse = ''
		this.nouveauMotDePasse = ''
		this.gererFocus()
	},
	afficherModaleMotDePasse () {
		this.elementPrecedent = (document.activeElement || document.body)
		this.modale = 'mot-de-passe'
		this.$nextTick(() => {
			document.querySelector('#champ-motdepasse')?.focus()
		})
	},
	verifierMotDePasse () {
		this.chargement = true
		axios.post(this.hote + '/api/verifier-mot-de-passe', {
			pad: this.pad.id,
			acces: this.accesAutorise,
			motdepasse: this.motDePasse
		}).then((reponse) => {
			const donnees = reponse.data
			this.fermerModaleMotDePasse()
			this.chargement = false
			this.accesAutorise = true
			this.modifierCaracteristique(this.identifiant, 'identifiant', donnees.identifiant)
			this.modifierCaracteristique(donnees.identifiant, 'nom', donnees.nom)
			const pads = JSON.parse(JSON.stringify(this.pads))
			if (!pads.includes(parseInt(this.pad.id, 10))) {
				pads.push(parseInt(this.pad.id, 10))
			}
			this.identifiant = donnees.identifiant
			this.nom = donnees.nom
			this.langue = donnees.langue
			this.statut = 'auteur'
			this.pads = pads
			this.$socket.emit('connexion', { pad: this.pad.id, identifiant: this.identifiant, nom: this.nom })
			if (donnees.hasOwnProperty('blocs') && donnees.hasOwnProperty('activite') && donnees.hasOwnProperty('pad')) {
				this.blocs = donnees.blocs
				this.activite = donnees.activite
				this.pad.code = donnees.pad.code
				this.pad.colonnes = donnees.pad.colonnes
				this.pad.affichageColonnes = donnees.pad.affichageColonnes
				if (this.pad.affichage === 'colonnes') {
					this.definirColonnes(this.blocs)
					if (!this.mobile) {
						this.$nextTick(() => {
							this.activerDefilementHorizontal()
						})
					}
				}
				this.afficherBlocURL()
			}
			this.notification = this.$t('padDebloque')
		}).catch((err) => {
			this.chargement = false
			if (err.response?.data?.message === 'motdepasse_incorrect') {
				this.message = this.$t('motDePassePasCorrect')
			} else if (err.response?.data?.message === 'tentatives_nombreuses') {
				this.message = this.$t('erreurTentativesNombreuses')
			} else {
				this.message = this.definirMessageErreur(err)
			}
		})
	},
	fermerModaleMotDePasse () {
		this.motDePasse = ''
		this.modale = ''
		this.modificationCode = false
		this.codeVisible = false
		this.gererFocus()
	},
	afficherSeDeconnecterPad () {
		this.messageConfirmation = this.admin ? this.$t('confirmationSeDeconnecterPad') : this.$t('confirmationSeDeconnecterPadAnonyme')
		this.typeConfirmation = 'deconnecter-pad'
		this.elementPrecedent = (document.activeElement || document.body)
		this.modaleConfirmation = true
		this.$nextTick(() => {
			document.querySelector('.modale .bouton')?.focus()
		})
	},
	seDeconnecterPad () {
		this.modaleConfirmation = false
		this.chargement = true
		axios.post(this.hote + '/api/deconnecter-pad', {
			identifiant: this.identifiant
		}).then(() => {
			window.location.replace('/')
		}).catch((err) => {
			this.chargement = false
			this.message = this.definirMessageErreur(err)
		})
	},
	async actualiserDonneesPad () {
		try {
			const reponse = await axios.post(this.hote + '/api/recuperer-donnees-pad', {
				id: this.pad.id,
				token: this.pad.token
			}, {
				headers: { 'Content-Type': 'application/json' }
			})
			if (reponse && reponse.hasOwnProperty('data') && reponse.data !== 'erreur') {
				this.pad = reponse.data.pad
				this.blocs = reponse.data.blocs
				this.activite = reponse.data.activite
				if (this.pad.affichage === 'colonnes') {
					this.definirColonnes(this.blocs)
				}
			}
		} catch (err) {
			if (err.response?.status === 403) window.location.reload()
		}
	},
	appliquerChangementDroitsAdmin () {
		if (!this.admin && this.pad.acces !== 'public') {
			window.location.reload()
			return
		}
		this.actualiserDonneesPad()
	}
}
