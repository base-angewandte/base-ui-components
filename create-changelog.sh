#!/bin/bash

# script to execute all steps for creating a changelog branch ready for a PR
# execute via npm: `npm run changelog -- {version_bump}`
# values for version_bump: 'major', 'minor', 'patch', {sem_ver}
#
# * creates a branch `feature/changelog`
# * updates the version number in `package.json` and `package-lock.json`
# * creates the changelog
# * waits for the user to adapt the changelog
# * on user confirmation then commits changelog and package.json
# * pushes the branch to remote
# * returns to develop

# get the current branch name
current_branch=`git rev-parse --abbrev-ref HEAD`

# check if it is safe to create and change to new branch feature/changelog

# check on which branch user is currently on
if [[ $current_branch != "feature/changelog" ]]
then
  # if other then feature/changelog check if branch already exists
  if [[ `git branch --list feature/changelog` ]]
  then
    # if yes inform user and quit the script
    echo "Branch feature/changelog already exists! Please make sure this branch is not already in use and switch to the branch manually if you really want to use the existing branch before running the script again"
    exit 1
  fi
  echo "Creating and switching to new branch feature/changelog"
  # create a branch for the changelog PR
  git checkout -b feature/changelog
fi

# create a regex for allowed values of the command line argument ('major'|'minor'|'patch'|{version})
allowed_bump_values="^(major|minor|patch|[0-9]+\.[0-9]+\.[0-9]+)$"

# check if the command line argument matches allowed values
if [[ "$1" =~ $allowed_bump_values ]]; then
  # if yes set the variable to the specified command line argument
  VERSION_BUMP=$1
else
  # if not inform user and stop script
  echo "No or incorrect value for version bump! Set value ('major'|'minor'|'patch'|{version}) with 'npm run changelog -- {version_bump}' - stopping script!"
  exit 1
fi

# create a temporary git tag to make sure conventional-changelog is using the right commits
# get the current version from package.json
PACKAGE_VERSION_OLD=$(cat package.json \
  | grep version \
  | head -1 \
  | awk -F: '{ print $2 }' \
  | sed 's/[", ]//g')

echo "Creating necessary version tag for v$PACKAGE_VERSION_OLD now"
# search the right commit in the log and get the commit hash
TAG_COMMIT=`git log --grep=^$PACKAGE_VERSION_OLD$ --oneline | awk '{print $1}'`
# checkout the branch where last changelog was created
git checkout $TAG_COMMIT
# tag this branch with a temporary tag including 'v' (to distinguish it from the real tags (without 'v'))
git tag v$PACKAGE_VERSION_OLD
# return to changelog
git checkout feature/changelog
echo "Added tag v$PACKAGE_VERSION_OLD to commit $TAG_COMMIT"

# update the package version in package.json (and package-lock.json) without a commit
# adding the version bump string via echo execution instead of directly to avoid
# npm warning "Unknown env config 'version-bump'. This will stop working in the next major version of npm."
npm version --commit-hooks false --git-tag-version false $(echo $VERSION_BUMP)

# get the updated version from package.json
PACKAGE_VERSION=$(cat package.json \
  | grep version \
  | head -1 \
  | awk -F: '{ print $2 }' \
  | sed 's/[", ]//g')

# inform user
echo "Successfully updated package version to $PACKAGE_VERSION"

echo "Creating changelog now"
# create changelog
gulp -f gulpfile.js changelog

# after changelog creation we want to review and adapt changelog - wait for user confirmation
# until this is done
read -p "Review changelog and press 'Y' to continue when ready (Y/N): " confirm

# check if answer was no and clean up before exit!
if [[ $confirm != [yY] && $confirm != [yY][eE][sS] ]]
then
  echo "Changelog creation aborted! All changes will be reset!"
  # reset uncommited changes
  git reset --hard HEAD
  # return to develop branch
  git checkout develop
  # delete changelog branch
  git branch -d feature/changelog
  # delete the initially created temporary tag again
  git tag -d v$PACKAGE_VERSION_OLD
  # exit the program
  exit 1
fi

# otherwise continue with script
# commit the new version (incl. CHANGELOG)
git add CHANGELOG.md package.json package-lock.json
# create a commit with the version as commit message
git commit -m "$PACKAGE_VERSION"

# rebase before pushing
git rebase develop
# push to the repository
git push --set-upstream origin feature/changelog
# return to develop branch
git checkout develop
# delete the initially created temporary tag again
git tag -d v$PACKAGE_VERSION_OLD

# inform user everything was successfully completed
echo "Successfully updated CHANGELOG.md, commited and pushed branch feature/changelog"
