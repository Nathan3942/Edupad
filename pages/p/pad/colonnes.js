export default {
	definirColonnes (blocs) {
		const colonnes = []
		const affichageColonnes = []
		let blocsModifies
		if (this.pad.colonnes && this.pad.colonnes.length > 0) {
			this.pad.colonnes.forEach(() => {
				colonnes.push([])
			})
			blocsModifies = blocs.map((bloc) => {
				if (bloc.colonne !== undefined && bloc.colonne >= 0 && bloc.colonne < colonnes.length) {
					return bloc
				}
				return { ...bloc, colonne: 0 }
			})
			blocsModifies.forEach((bloc) => {
				colonnes[bloc.colonne].push(bloc)
			})
			this.pad.affichageColonnes.forEach((affichage) => {
				affichageColonnes.push(affichage)
			})
		} else {
			this.pad.colonnes = [this.$t('colonneSansTitre')]
			this.pad.affichageColonnes = [true]
			colonnes.push([])
			blocsModifies = blocs.map((bloc) => ({ ...bloc, colonne: 0 }))
			blocsModifies.forEach((bloc) => {
				colonnes[0].push(bloc)
			})
			affichageColonnes.push(true)
		}
		this.blocs = blocsModifies
		this.colonnes = colonnes
		this.affichageColonnes = affichageColonnes
	},
	gererMenuColonne (indexCol) {
		this.elementPrecedent = (document.activeElement || document.body)
		this.menuColonne = this.menuColonne === indexCol ? null : indexCol
		if (this.menuColonne === indexCol) {
			this.$nextTick(() => {
				const menu = document.querySelectorAll('.menu-deroulant-colonne')[indexCol]
				if (menu) menu.querySelector('[role="menuitem"]')?.focus()
			})
		}
	},
	ouvrirModaleColonne (type, index) {
		if (type === 'creation' && this.limiteColonnesAtteinte) {
			this.message = this.$t('limiteColonnes', { limite: this.limiteColonnes })
			return
		}
		if (type === 'edition') {
			this.colonne = index
			this.titreModaleColonne = this.$t('modifierColonne')
			this.titreColonne = this.pad.colonnes[index]
			this.menuColonne = null
			const menu = document.querySelectorAll('.menu-deroulant-colonne')[index]
			this.elementPrecedent = (menu ? (menu.querySelector('.bouton-menu') || document.body) : document.body)
		} else {
			this.titreModaleColonne = this.$t('ajouterColonne')
			this.elementPrecedent = (document.activeElement || document.body)
		}
		this.modeColonne = type
		this.modale = 'colonne'
		this.$nextTick(() => {
			document.querySelector('#champ-nom-colonne')?.focus()
		})
	},
	ajouterColonne (indexColonne) {
		let titre
		if ((this.modale === 'colonne' && this.titreColonne.trim() === '') || (this.modale === '' && this.menuColonne === null)) {
			return
		}
		if (this.limiteColonnesAtteinte) {
			this.menuColonne = null
			if (this.modale === 'colonne') {
				this.fermerModaleColonne()
			}
			this.message = this.$t('limiteColonnes', { limite: this.limiteColonnes })
			return
		}
		if (this.menuColonne !== null) {
			this.menuColonne = null
			const titreParDefaut = this.$t('colonneSansTitre')
			titre = titreParDefaut
			let compteur = 2
			while (this.pad.colonnes.includes(titre)) {
				titre = titreParDefaut + ' (' + compteur + ')'
				compteur++
			}
		} else {
			titre = this.titreColonne.trim()
		}
		this.chargement = true
		this.$socket.emit('ajoutercolonne', this.pad.id, titre, indexColonne, this.identifiant, this.nom)
		if (this.modale === 'colonne') {
			this.fermerModaleColonne()
		}
	},
	modifierColonne () {
		if (this.titreColonne.trim() !== '') {
			this.chargement = true
			this.$socket.emit('modifiertitrecolonne', this.pad.id, this.titreColonne.trim(), this.colonne, this.identifiant)
			this.fermerModaleColonne()
		}
	},
	dupliquerColonne (index) {
		const menu = document.querySelectorAll('.menu-deroulant-colonne')[index]
		const bouton = (menu ? (menu.querySelector('.bouton-menu') || document.body) : document.body)
		this.elementPrecedent = null
		this.menuColonne = null
		if (this.limiteColonnesAtteinte) {
			this.message = this.$t('limiteColonnes', { limite: this.limiteColonnes })
			return
		}
		this.chargement = true
		this.$nextTick(() => {
			bouton.focus()
		})
		this.$socket.emit('dupliquercolonne', this.pad.id, this.pad.token, index, this.identifiant, this.nom)
	},
	afficherColonne (colonne) {
		this.menuColonne = null
		this.chargement = true
		this.$socket.emit('modifieraffichagecolonne', this.pad.id, true, colonne, this.identifiant)
	},
	masquerColonne (colonne) {
		this.menuColonne = null
		this.chargement = true
		this.$socket.emit('modifieraffichagecolonne', this.pad.id, false, colonne, this.identifiant)
	},
	afficherViderColonne (index) {
		this.colonne = index
		this.titreColonne = this.pad.colonnes[index]
		this.messageConfirmation = this.$t('confirmationViderColonne')
		this.typeConfirmation = 'vider-colonne'
		const menu = document.querySelectorAll('.menu-deroulant-colonne')[index]
		this.elementPrecedent = (menu ? (menu.querySelector('.bouton-menu') || document.body) : document.body)
		this.menuColonne = null
		this.modaleConfirmation = true
		this.$nextTick(() => {
			document.querySelector('.modale .bouton')?.focus()
		})
	},
	viderColonne () {
		this.modaleConfirmation = false
		this.chargement = true
		this.$socket.emit('vidercolonne', this.pad.id, this.titreColonne, this.colonne, this.identifiant, this.nom)
		this.fermerModaleColonne()
	},
	afficherSupprimerColonne (index) {
		this.colonne = index
		this.titreColonne = this.pad.colonnes[index]
		this.messageConfirmation = this.$t('confirmationSupprimerColonne')
		this.typeConfirmation = 'supprimer-colonne'
		const menu = document.querySelectorAll('.menu-deroulant-colonne')[index]
		this.elementPrecedent = (menu ? (menu.querySelector('.bouton-menu') || document.body) : document.body)
		this.menuColonne = null
		this.modaleConfirmation = true
		this.$nextTick(() => {
			document.querySelector('.modale .bouton')?.focus()
		})
	},
	supprimerColonne () {
		this.modaleConfirmation = false
		this.chargement = true
		this.$socket.emit('supprimercolonne', this.pad.id, this.titreColonne, this.colonne, this.identifiant, this.nom)
		this.fermerModaleColonne()
	},
	fermerModaleColonne () {
		this.modale = ''
		this.titreModaleColonne = ''
		this.titreColonne = ''
		this.modeColonne = ''
		this.colonne = 0
		this.gererFocus()
	},
	deplacerColonne (direction, colonne) {
		this.chargement = true
		this.$socket.emit('deplacercolonne', this.pad.id, this.pad.colonnes[colonne], direction, colonne, this.identifiant, this.nom)
	},
	definirLargeurCapsules () {
		switch (this.pad.largeur) {
		case 'large':
			return { default: 4, 1729: 4, 1449: 3, 1365: 2, 899: 2, 499: 1 }
		default:
			return { default: 5, 1729: 5, 1449: 4, 1365: 3, 899: 2, 499: 1 }
		}
	},
	activerDefilementHorizontal () {
		const pad = document.querySelector('#pad')
		pad.addEventListener('mousedown', this.commencerDefilementHorizontal)
		pad.addEventListener('mouseleave', this.terminerDefilementHorizontal)
		pad.addEventListener('mouseup', this.terminerDefilementHorizontal)
		pad.addEventListener('mousemove', this.poursuivreDefilementHorizontal)
	},
	desactiverDefilementHorizontal () {
		const pad = document.querySelector('#pad')
		pad.removeEventListener('mousedown', this.commencerDefilementHorizontal)
		pad.removeEventListener('mouseleave', this.terminerDefilementHorizontal)
		pad.removeEventListener('mouseup', this.terminerDefilementHorizontal)
		pad.removeEventListener('mousemove', this.poursuivreDefilementHorizontal)
	},
	commencerDefilementHorizontal (event) {
		const pad = document.querySelector('#pad')
		this.defilement = true
		this.depart = event.pageX - pad.offsetLeft
		this.distance = pad.scrollLeft
	},
	terminerDefilementHorizontal () {
		this.defilement = false
	},
	poursuivreDefilementHorizontal (event) {
		if (!this.defilement) { return }
		event.preventDefault()
		const pad = document.querySelector('#pad')
		const x = event.pageX - pad.offsetLeft
		const delta = (x - this.depart) * 1.5
		pad.scrollLeft = this.distance - delta
	}
}
