{ pkgs, ... }: {
  # https://devenv.sh/basics/
  #
  # This is the main configuration file for your development environment.
  # It's where you would define packages, services, and scripts to use
  # in your development shell.
  #
  # For more information, see the devenv.sh documentation.
  packages = [
    pkgs.nodejs_20
    pkgs.remote-exec
  ];
}
